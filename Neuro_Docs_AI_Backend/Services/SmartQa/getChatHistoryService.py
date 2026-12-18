from typing import Optional

from Utils.firestoreHelpers import getOwnedChat, queryDocsPaginated
from Utils.timestampUtils import toIso


async def fetchChatHistory(
    docId: str,
    userId: str,
    limit: int = 5,
    cursor: Optional[str] = None,
) -> tuple[list[dict], Optional[str], bool]:
    """Fetch a page of chat turns for a document, newest first."""
    # ── 1. Verify ownership via the parent document ──
    await getOwnedChat(docId, userId)

    # ── 2. Query paginated chat history ──
    docs, nextCursor, hasMore = await queryDocsPaginated(
        "ChatHistory",
        field="docId",
        op="==",
        value=docId,
        orderBy="createdAt",
        direction="DESC",
        limit=limit,
        cursor=cursor,
    )

    turns = []
    for turn in docs:
        data = turn.to_dict() or {}
        turns.append({
            "id": turn.id,
            "prompt": data.get("prompt", ""),
            "response": data.get("response", ""),
            "createdAt": toIso(data.get("createdAt")),
        })

    return turns, nextCursor, hasMore
