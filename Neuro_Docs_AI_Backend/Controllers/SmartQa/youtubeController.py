import logging

from Models.smartQaModels import YoutubeRequest
from Services.SmartQa.youtubeService import ingestYoutube
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleYoutube(request: YoutubeRequest, userId: str):
    url = str(request.url)

    try:
        await ingestYoutube(url=url, userId=userId)
    except ValueError as e:
        return errorResponse(
            statusCode=422,
            message=str(e),
            displayUi=True,
        )
    except RuntimeError:
        logger.exception("YouTube ingestion runtime error")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
        )
    except Exception:
        logger.exception("Unexpected error in handleYoutube")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
        )

    return successResponse(
        statusCode=200,
        message="YouTube video content has been imported and is ready to use.",
        displayUi=True,
    )
