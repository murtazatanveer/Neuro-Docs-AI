import logging
from Services.SmartQa.promptService import answerPrompt
from Utils.responceHelper import successResponse, errorResponse

from Models.smartQaModels import PromptRequest

logger = logging.getLogger(__name__)


async def handlePrompt(docId: str, request: PromptRequest, userId: str):

    # ── Validate ──
    if not request.userPrompt or not request.userPrompt.strip():
        return errorResponse(400, "Please type a prompt to continue.", displayUi=True)

    # ── Call service ──
    try:
        answer = await answerPrompt(
            userPrompt=request.userPrompt.strip(),
            docId=docId,
            userId=userId,
        )
    except ValueError as e:
        return errorResponse(404, str(e))
    except RuntimeError:
        logger.exception("Prompt runtime error")
        return errorResponse(500, "Internal server error")
    except Exception:
        logger.exception("Unexpected error in handlePrompt")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
            displayUi=False,
        )

    # ── Success ──
    return successResponse(
        statusCode=200,
        message="Answer generated successfully",
        displayUi=False,
        data={
            "answer": answer,
        },
    )
