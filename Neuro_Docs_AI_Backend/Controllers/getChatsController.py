import traceback

from Services.getChatsService import fetchUserChats
from Utils.responceHelper import successResponse, errorResponse


async def handleGetChats(userId: str):
   
    try:
        chats = await fetchUserChats(userId)
    except Exception as e:
        traceback.print_exc()
        return errorResponse(
            statusCode=500,
            message=f"Failed to fetch chats: {type(e).__name__}: {e}",
            displayUi=False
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