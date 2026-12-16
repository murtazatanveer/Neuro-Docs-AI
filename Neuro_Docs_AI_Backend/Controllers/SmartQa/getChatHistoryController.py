import logging

from Services.SmartQa.getChatHistoryService import fetchChatHistory
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleGetChatHistory(docId: str, userId: str):

    try:
        history = await fetchChatHistory(docId=docId, userId=userId)
    except ValueError as e:
        return errorResponse(404, str(e))
    except RuntimeError:
        logger.exception("Failed to fetch chat history")
        return errorResponse(500, "Internal server error")
    except Exception:
        logger.exception("Unexpected error in handleGetChatHistory")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
        )

    return successResponse(
        statusCode=200,
        message=f"Fetched {len(history)} chat turns",
        data={
            "history": history,
            "count": len(history),
        },
    )