import re

from google.cloud import firestore

from Utils.embedding import embedBatch
from Utils.firestoreHelpers import addDoc, getOwnedChat, updateDoc

from Configuration.creating_index import getIndex
from Configuration.config import settings
from Configuration.gemini_client import get_gemini_main_client

from Prompts.routeSelectorPrompt import createQueryRoutingPrompt
from Prompts.createRagPrompt import createRagPrompt
from Prompts.createYoutubeRagPrompt import createYoutubeRagPrompt


# ═══════════════════════════════════════════════════════════════
# ROUTING — classify the user's query
# ═══════════════════════════════════════════════════════════════
async def classifyQuery(userPrompt: str) -> int:
    prompt = createQueryRoutingPrompt(userPrompt)

    response = await get_gemini_main_client().aio.models.generate_content(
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
) -> None:
    """Save one chat turn to Firestore."""
    await addDoc("ChatHistory", {
        "docId": docId,
        "prompt": userPrompt,
        "response": response,
        "createdAt": firestore.SERVER_TIMESTAMP,
    })


def _buildRagPrompt(doc: dict, routingQuery: int, context: str, userPrompt: str) -> str:
    if doc.get("sourceType") == "youtube":
        transcriptLanguage = doc.get("lan") or "en"
        return createYoutubeRagPrompt(
            routingQuery=routingQuery,
            context=context,
            userQuery=userPrompt,
            transcriptLanguage=transcriptLanguage,
        )
    return createRagPrompt(
        routingQuery=routingQuery,
        context=context,
        userQuery=userPrompt,
    )


# ═══════════════════════════════════════════════════════════════
# FULL RAG — /prompt/{docId}
# ═══════════════════════════════════════════════════════════════
async def answerPrompt(userPrompt: str, docId: str, userId: str) -> str:
    # ── 1. Fetch + verify ownership ──
    doc = await getOwnedChat(docId, userId)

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
        await _saveChatHistory(docId, userPrompt, answer)
        return answer

    # ── 4. Context + prompt ──
    context = "\n\n---\n\n".join(chunkTexts)
    ragPrompt = _buildRagPrompt(
        doc=doc,
        routingQuery=routingQuery,
        context=context,
        userPrompt=userPrompt,
    )

    # ── 5. Generate ──
    try:
        chat = get_gemini_main_client().aio.chats.create(model=settings.llm_model)
        response = await chat.send_message(ragPrompt)
        answer = response.text.strip()
    except Exception as e:
        raise RuntimeError(f"LLM generation failed: {e}")

    # ── 6. Log to ChatHistory ──
    await _saveChatHistory(docId, userPrompt, answer)

    return answer
