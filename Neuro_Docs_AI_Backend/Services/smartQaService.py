import io
import re
import uuid

from google.cloud import firestore

from Configuration.chunking import process_document
from Configuration.embedding import embedBatch
from Configuration.creating_index import getIndex
from Configuration.config import settings
from Configuration.gemini_client import gemini_client

from Utils.firestoreHelpers import addDoc, getDoc,updateDoc
from Utils.supabaseHelpers import setDoc, deleteFile
from Utils.namespaceUtils import buildNamespace
from Prompts.routeSelectorPrompt import createQueryRoutingPrompt
from Prompts.createRagPrompt import createRagPrompt


# INGEST — /set-doc
async def ingestDocument(fileBytes: bytes, fileName: str, userId: str) -> dict:
    
    # ── 1. Chunk ──
    parseResult = process_document(
        file_obj=io.BytesIO(fileBytes),
        filename=fileName,
    )
    chunks = parseResult["chunks"]
    totalWords = parseResult["total_words"]

    if not chunks:
        raise ValueError("Document is too short")

    # ── 2. Validate word count ──
    if totalWords > settings.max_total_words:
        raise ValueError(
            f"Document is too long, {totalWords:,} words."
            f"Maximum allowed words are {settings.max_total_words:,} words."
        )

    # ── 3. Embed ──
    texts = [c["text"] for c in chunks]
    vectors = await embedBatch(texts, task_type="RETRIEVAL_DOCUMENT")

    # ── 4. Identifiers ──
    serialNo = str(uuid.uuid4())
    namespace = buildNamespace(userId, serialNo)

    # ── 5. Supabase upload (via helper) ──
    try:
        storagePath = await setDoc(userId, serialNo, fileBytes)
    except Exception as e:
        raise RuntimeError(f"Supabase upload failed: {e}")

    # ── 6. Pinecone upsert ──
    index = None
    try:
        index = await getIndex(len(vectors[0]))

        records = [
            {
                "id": f"{fileName}::{chunks[i]['chunk_index']}",
                "values": vectors[i],
                "metadata": {
                    "text": chunks[i]["text"],
                    "source": chunks[i]["source"],
                    "chunkIndex": chunks[i]["chunk_index"],
                    "wordCount": chunks[i]["word_count"],
                    "totalChunks": chunks[i]["total_chunks"],
                },
            }
            for i in range(len(chunks))
        ]

        await index.upsert(vectors=records, namespace=namespace)
    except Exception as e:
        # Rollback: delete uploaded file via helper
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        raise RuntimeError(f"Pinecone upsert failed: {e}")

    # ── 7. Firestore (via helper) ──
    try:
        docId = await addDoc("Chats", {
            "uid": userId,
            "path": storagePath,
            "namespace": namespace,
            "fileName": fileName,
            "updatedAt": firestore.SERVER_TIMESTAMP,
        })
    except Exception as e:
        # Rollback: Supabase + Pinecone
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        try:
            if index is not None:
                await index.delete(delete_all=True, namespace=namespace)
        except Exception:
            pass
        raise RuntimeError(f"Firestore write failed: {e}")

    return {
        "fileName": fileName,
        "serialNo": serialNo,
        "storagePath": storagePath,
        "namespace": namespace,
        "fileSizeBytes": len(fileBytes),
        "totalWords": totalWords,
        "totalChunks": len(chunks),
        "documentId": docId,
    }


# ═══════════════════════════════════════════════════════════════
# ROUTING — classify the user's query
# ═══════════════════════════════════════════════════════════════
async def classifyQuery(userPrompt: str) -> int:
    """Classify user query: 1 (specific), 2 (overview), 3 (broad)."""
    prompt = createQueryRoutingPrompt(userPrompt)

    response = await gemini_client.aio.models.generate_content(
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
            "namespace": namespace,
            "documentId": docId,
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
        chat = gemini_client.aio.chats.create(model=settings.llm_model)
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
        "namespace": namespace,
        "documentId": docId,
        "historyId": historyId,
    }