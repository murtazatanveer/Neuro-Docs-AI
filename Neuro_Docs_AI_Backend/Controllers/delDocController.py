from Services.delDocService import deleteDocument
from Utils.responceHelper import successResponse, errorResponse


async def handleDelDoc(docId: str, userId: str):
    # print("1st")
    try:
        # print("2nd")
        
        result = await deleteDocument(docId=docId, userId=userId)
    except ValueError as e:
        # print("3rd")

        return errorResponse(404, str(e),displayUi=True)
    except RuntimeError as e:
        # print("4th")
        return errorResponse(500, str(e))
    except Exception as e:
        # print("5th")
        return errorResponse(
            statusCode=500,
            message=f"Failed to delete document: {type(e).__name__}: {e}",
        )

    # print("6th")
    return successResponse(
        statusCode=200,
        message="Chat deleted successfully",
        displayUi=True,
        data={
            "docId": docId,
            "deleted": {
                "supabaseFile": result["supabaseFile"],
                "pineconeNamespace": result["pineconeNamespace"],
                "chatHistoryTurns": result["chatHistoryTurns"],
                "chatDocument": result["chatDocument"],
            },
        },
    )