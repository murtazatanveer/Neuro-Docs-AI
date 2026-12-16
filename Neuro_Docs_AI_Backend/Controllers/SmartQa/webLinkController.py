import logging

from Models.smartQaModels import WebLinkRequest
from Services.SmartQa.webLinkService import ingestWebLink
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleWebLink(request: WebLinkRequest, userId: str):

    url = str(request.url)

    # ── 1. Ingest ──
    try:
        await ingestWebLink(url=url, userId=userId)
    except ValueError as e:
        return errorResponse(
            statusCode=422,
            message=str(e),
            displayUi=True,
        )
    except RuntimeError:
        logger.exception("Web link ingestion runtime error")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
        )
    except Exception:
        logger.exception("Unexpected error in handleWebLink")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
        )

    return successResponse(
        statusCode=200,
        message="Website content has been imported and is ready to use.",
        displayUi=True,
    )