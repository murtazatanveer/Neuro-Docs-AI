import logging

from Services.SmartQa.getChatsService import fetchUserChats
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleGetChats(userId: str):

    try:
        chats = await fetchUserChats(userId)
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
        },
    )