import traceback

from Services.getChatHistoryService import fetchChatHistory
from Utils.responceHelper import successResponse, errorResponse

async def handleGetChatHistory(docId: str, userId: str):
  
    try:
        history = await fetchChatHistory(docId=docId, userId=userId)
    except ValueError as e:
        return errorResponse(404, str(e))
    except RuntimeError as e:
        return errorResponse(500, str(e))
    except Exception as e:
        traceback.print_exc()
        return errorResponse(
            statusCode=500,
            message=f"Failed to fetch chat history: {type(e).__name__}: {e}",
        )

    return successResponse(
        statusCode=200,
        message=f"Fetched {len(history)} chat turns",
        data={
            "docId": docId,
            "history": history,
            "count": len(history),
        },
    )