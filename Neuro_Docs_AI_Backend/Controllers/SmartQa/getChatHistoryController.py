import logging
from typing import Optional

from Services.SmartQa.getChatHistoryService import fetchChatHistory
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleGetChatHistory(
    docId: str,
    userId: str,
    limit: int = 5,
    cursor: Optional[str] = None,
):
    try:
        history, nextCursor, hasMore = await fetchChatHistory(
            docId=docId,
            userId=userId,
            limit=limit,
            cursor=cursor,
        )
    except ValueError as e:
        status = 400 if "cursor" in str(e).lower() else 404
        return errorResponse(status, str(e), displayUi=False)
    except RuntimeError:
        logger.exception("Failed to fetch chat history")
        return errorResponse(500, "Internal server error", displayUi=False)
    except Exception:
        logger.exception("Unexpected error in handleGetChatHistory")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
            displayUi=False,
        )

    return successResponse(
        statusCode=200,
        message=f"Fetched {len(history)} chat turns",
        displayUi=False,
        data={
            "history": history,
            "count": len(history),
            "nextCursor": nextCursor,
            "hasMore": hasMore,
        },
    )
