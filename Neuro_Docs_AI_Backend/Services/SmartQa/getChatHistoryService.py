
from Utils.firestoreHelpers import getOwnedChat, queryDocs
from Utils.timestampUtils import toIso


async def fetchChatHistory(docId: str, userId: str) -> list[dict]:
    """Fetch all chat turns for a document, newest first."""
    # ── 1. Verify ownership via the parent document ──
    await getOwnedChat(docId, userId)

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