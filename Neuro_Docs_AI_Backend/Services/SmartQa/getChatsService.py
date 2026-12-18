from typing import Optional

from Utils.firestoreHelpers import queryDocsPaginated
from Utils.timestampUtils import toIso


async def fetchUserChats(
    userId: str,
    limit: int = 5,
    cursor: Optional[str] = None,
) -> tuple[list[dict], Optional[str], bool]:
    """Fetch a page of chats belonging to userId, ordered newest → oldest."""
    docs, nextCursor, hasMore = await queryDocsPaginated(
        "Chats",
        field="uid",
        op="==",
        value=userId,
        orderBy="updatedAt",
        direction="DESC",
        limit=limit,
        cursor=cursor,
    )

    results = []
    for doc in docs:
        data = doc.to_dict() or {}
        results.append({
            "id": doc.id,
            "fileName": data.get("fileName", ""),
            "path": data.get("path", ""),
            "namespace": data.get("namespace", ""),
            "sourceType": data.get("sourceType", "document"),
            "updatedAt": toIso(data.get("updatedAt")),
        })

    return results, nextCursor, hasMore
