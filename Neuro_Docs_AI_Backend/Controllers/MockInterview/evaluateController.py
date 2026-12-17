import logging

from Models.mockInterviewModels import EvaluateAnswerRequest
from Services.MockInterview.evaluateService import evaluateInterviewAnswer
from Utils.responceHelper import errorResponse, successResponse

logger = logging.getLogger(__name__)


async def handleEvaluateAnswer(request: EvaluateAnswerRequest, userId: str):
    try:
        result = await evaluateInterviewAnswer(
            interviewId=request.interviewId,
            userId=userId,
            question=request.question,
            userAnswer=request.userAnswer,
        )
    except ValueError as e:
        return errorResponse(404, str(e), displayUi=True)
    except RuntimeError:
        logger.exception("Mock interview evaluation runtime error")
        return errorResponse(
            502,
            "We couldn’t evaluate your answer right now. Please try again.",
            displayUi=True,
        )
    except Exception:
        logger.exception("Unexpected error in handleEvaluateAnswer")
        return errorResponse(500, "Internal server error", displayUi=False)

    return successResponse(
        statusCode=200,
        message="Answer evaluated successfully",
        displayUi=False,
        data=result,
    )
