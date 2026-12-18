from typing import Optional

from Utils.firestoreHelpers import queryDocsPaginated


async def fetchUserInterviews(
    userId: str,
    limit: int = 5,
    cursor: Optional[str] = None,
) -> tuple[list[dict], Optional[str], bool]:
    """Fetch a page of mock interviews belonging to userId, ordered newest → oldest."""
    docs, nextCursor, hasMore = await queryDocsPaginated(
        "MockInterviews",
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
            "docId": doc.id,
            "fileName": data.get("fileName", ""),
            "overallScore": data.get("overallScore", 0.0),
            "status": data.get("status", ""),
            "difficulty": data.get("difficulty", ""),
            "totalQuestions": data.get("totalQuestions", 0),
        })

    return results, nextCursor, hasMore
