"""
Service: fetch chat history for a specific document.
"""

from Utils.firestoreHelpers import getDoc, queryDocs
from Utils.timestampUtils import toIso


async def fetchChatHistory(docId: str, userId: str) -> list[dict]:
    """Fetch all chat turns for a document, newest first."""
    # ── 1. Verify ownership via the parent document ──
    doc = await getDoc("Chats", docId)
    if not doc:
        raise ValueError(f"Document not found: {docId}")
    if doc.get("uid") != userId:
        raise ValueError("You do not have access to this document")

    # ── 2. Query chat history ──
    turns = []
    async for turn in queryDocs(
        "ChatHistory",
        field="docId",
        op="==",
        value=docId,
        orderBy="createdAt",
        direction="DESC",
    ):
        data = turn.to_dict() or {}
        turns.append({
            "id": turn.id,
            "prompt": data.get("prompt", ""),
            "response": data.get("response", ""),
            "createdAt": toIso(data.get("createdAt")),
        })

    return turns