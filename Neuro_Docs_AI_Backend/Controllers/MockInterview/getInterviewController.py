import logging

from Services.MockInterview.getInterviewService import fetchInterviewById
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleGetInterview(interviewId: str, userId: str):
    try:
        interview = await fetchInterviewById(interviewId=interviewId, userId=userId)
    except LookupError:
        return errorResponse(
            statusCode=404,
            message="Interview session not found.",
            displayUi=True,
        )
    except Exception:
        logger.exception("Failed to fetch mock interview %s", interviewId)
        return errorResponse(
            statusCode=500,
            message="Internal server error",
            displayUi=False,
        )

    return successResponse(
        statusCode=200,
        message="Fetched mock interview",
        displayUi=False,
        data={"interview": interview},
    )
