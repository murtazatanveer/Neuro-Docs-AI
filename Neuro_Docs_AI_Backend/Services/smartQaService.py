import io
import re

from google.cloud import firestore

from Utils.chunking import process_document
from Utils.embedding import embedBatch
from Utils.firestoreHelpers import addDoc, getDoc,updateDoc
from Utils.ingestHelper import runIngestPipeline

from Configuration.creating_index import getIndex
from Configuration.config import settings
from Configuration.gemini_client import gemini_main_client

from Prompts.routeSelectorPrompt import createQueryRoutingPrompt
from Prompts.createRagPrompt import createRagPrompt


async def ingestDocument(fileBytes: bytes, fileName: str, userId: str) -> dict:
    # ── 1. Chunk ──
    parseResult = process_document(
        file_obj=io.BytesIO(fileBytes),
        filename=fileName,
    )
    chunks = parseResult["chunks"]
    totalWords = parseResult["total_words"]

    if not chunks or totalWords<500:
        raise ValueError("Document is too short")
    print("Total Chunks Before turncated : ",len(chunks))
    # ── 2. Cap at 270 chunks ──
    truncated = False
    if len(chunks) > settings.max_chunks_per_source:
        chunks = chunks[:settings.max_chunks_per_source]
        truncated = True
    print("Total Chunks After turncated : ",len(chunks))

    # ── 3. Delegate to shared pipeline ──
    result = await runIngestPipeline(
        fileBytes=fileBytes,
        fileName=fileName,
        userId=userId,
        chunks=chunks,
        totalWords=totalWords,
        firestoreFields={"sourceType": "document"},
    )

    # ── 4. Attach truncation info to the result ──
    result["truncated"] = truncated

    return result

# ═══════════════════════════════════════════════════════════════
# ROUTING — classify the user's query
# ═══════════════════════════════════════════════════════════════
async def classifyQuery(userPrompt: str) -> int:
    prompt = createQueryRoutingPrompt(userPrompt)

    response = await gemini_main_client.aio.models.generate_content(
        model=settings.llm_model,
        contents=prompt,
    )

    rawText = response.text.strip()
    match = re.search(r"[123]", rawText)
    return int(match.group(0)) if match else 1


# ═══════════════════════════════════════════════════════════════
# RETRIEVAL — fetch chunks based on routing
# ═══════════════════════════════════════════════════════════════
async def fetchChunksByRouting(
    routingQuery: int,
    namespace: str,
    userPrompt: str,
) -> list[str]:
    """Fetch chunks from Pinecone based on the routing decision."""
    index = await getIndex(3072)

    if routingQuery == 1:
        topK = 3
    elif routingQuery == 2:
        topK = 15
    else:
        topK = 6

    q_vec = (await embedBatch([userPrompt], task_type="RETRIEVAL_QUERY"))[0]

    results = await index.query(
        vector=q_vec,
        top_k=topK,
        namespace=namespace,
        include_metadata=True,
    )

    matches = results.get("matches", [])
    return [m["metadata"].get("text", "") for m in matches]


# ═══════════════════════════════════════════════════════════════
# CHAT HISTORY — private helper
# ═══════════════════════════════════════════════════════════════
async def _saveChatHistory(
    docId: str,
    userPrompt: str,
    response: str,
) -> str:
    """Save one chat turn to Firestore. Returns the new document's ID."""
    historyId = await addDoc("ChatHistory", {
        "docId": docId,
        "prompt": userPrompt,
        "response": response,
        "createdAt": firestore.SERVER_TIMESTAMP,
    })
    return historyId


# ═══════════════════════════════════════════════════════════════
# FULL RAG — /prompt/{docId}
# ═══════════════════════════════════════════════════════════════
async def answerPrompt(userPrompt: str, docId: str, userId: str) -> dict:
    # ── 1. Fetch + verify ownership ──
    doc = await getDoc("Chats", docId)
    if not doc:
        raise ValueError(f"Document not found: {docId}")
    if doc.get("uid") != userId:
        raise ValueError("You do not have access to this document")

    namespace = doc.get("namespace")
    if not namespace:
        raise RuntimeError(f"Document {docId} has no namespace stored")

    # ── 1B. Touch updatedAt ──
    await updateDoc("Chats", docId, {
        "updatedAt": firestore.SERVER_TIMESTAMP,
    })

    # ── 2. Classify ──
    routingQuery = await classifyQuery(userPrompt)

    # ── 3. Fetch chunks ──
    chunkTexts = await fetchChunksByRouting(routingQuery, namespace, userPrompt)
    if not chunkTexts:
        answer = "I don't have enough information."
        historyId = await _saveChatHistory(docId, userPrompt, answer)
        return {
            "answer": answer,
            "routingQuery": routingQuery,
            "chunksUsed": 0,
            "historyId": historyId,
        }

    # ── 4. Context + prompt ──
    context = "\n\n---\n\n".join(chunkTexts)
    ragPrompt = createRagPrompt(
        routingQuery=routingQuery,
        context=context,
        userQuery=userPrompt,
    )

    # ── 5. Generate ──
    try:
        chat = gemini_main_client.aio.chats.create(model=settings.llm_model)
        response = await chat.send_message(ragPrompt)
        answer = response.text.strip()
    except Exception as e:
        raise RuntimeError(f"LLM generation failed: {e}")

    # ── 6. Log to ChatHistory ──
    historyId = await _saveChatHistory(docId, userPrompt, answer)

    return {
        "answer": answer,
        "routingQuery": routingQuery,
        "chunksUsed": len(chunkTexts),
        "historyId": historyId,
    }