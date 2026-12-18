import logging
from typing import Optional

from Services.SmartQa.getChatsService import fetchUserChats
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleGetChats(
    userId: str,
    limit: int = 5,
    cursor: Optional[str] = None,
):
    try:
        chats, nextCursor, hasMore = await fetchUserChats(
            userId=userId,
            limit=limit,
            cursor=cursor,
        )
    except ValueError as e:
        return errorResponse(
            statusCode=400,
            message=str(e),
            displayUi=False,
        )
    except Exception:
        logger.exception("Failed to fetch chats")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
            displayUi=False,
        )

    return successResponse(
        statusCode=200,
        message=f"Fetched {len(chats)} chat(s)",
        displayUi=False,
        data={
            "chats": chats,
            "count": len(chats),
            "nextCursor": nextCursor,
            "hasMore": hasMore,
        },
    )
