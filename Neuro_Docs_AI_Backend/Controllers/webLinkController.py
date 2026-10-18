from Models.smartQaModels import WebLinkRequest
from Services.webLinkService import ingestWebLink
from Utils.responceHelper import successResponse, errorResponse


async def handleWebLink(request: WebLinkRequest, userId: str):
   
    url = str(request.url)

    # ── 1. Ingest ──
    try:
        result = await ingestWebLink(url=url, userId=userId)
    except ValueError as e:
        return errorResponse(
            statusCode=422,
            message=str(e),
            displayUi=True,
        )
    except RuntimeError as e:
        return errorResponse(
            statusCode=500,
            message=str(e),
        )
    except Exception as e:
        return errorResponse(
            statusCode=500,
            message=f"Unexpected error: {type(e).__name__}: {e}",
        )

    
    return successResponse(
        statusCode=200,
        message=f"Website Content Uploaded!",
        displayUi=True,
        truncated=result["truncated"],
        data={
            "documentId": result["documentId"],
            "totalWords": result["totalWords"],
            "totalChunks": result["totalChunks"],
        },
    )