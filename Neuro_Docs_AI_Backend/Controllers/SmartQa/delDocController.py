import logging

from Services.SmartQa.delDocService import deleteDocument
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleDelDoc(docId: str, userId: str):
    try:
        await deleteDocument(docId=docId, userId=userId)
    except ValueError as e:
        return errorResponse(404, str(e), displayUi=True)
    except RuntimeError:
        logger.exception("Document delete runtime error")
        return errorResponse(500, "Internal server error")
    except Exception:
        logger.exception("Unexpected error in handleDelDoc")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
        )

    return successResponse(
        statusCode=200,
        message="This conversation has been deleted.",
        displayUi=True,
    )
