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

    # ── 2. Build response ──
    warning = None
    if result["truncated"]:
        warning = (
            "Webpage is large. Only the content at the top will be preferred."
        )

    return successResponse(
        statusCode=200,
        message=f"Website Content Uploaded! {'' if warning is None else warning}",
        displayUi=True,
        data={
            "documentId": result["documentId"],
            "totalWords": result["totalWords"],
            "totalChunks": result["totalChunks"],
        },
    )