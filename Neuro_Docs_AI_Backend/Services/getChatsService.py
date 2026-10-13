"""
Service: fetch all chats for a user.
"""

from Utils.firestoreHelpers import queryDocs
from Utils.timestampUtils import toIso


async def fetchUserChats(userId: str) -> list[dict]:
    """Fetch all chats belonging to userId, ordered newest → oldest."""
    results = []

    async for doc in queryDocs(
        "Chats",
        field="uid",
        op="==",
        value=userId,
        orderBy="updatedAt",
        direction="DESC",
    ):
        data = doc.to_dict() or {}
        results.append({
            "id": doc.id,
            "fileName": data.get("fileName", ""),
            "path": data.get("path", ""),
            "namespace": data.get("namespace", ""),
            "updatedAt": toIso(data.get("updatedAt")),
        })

    return results