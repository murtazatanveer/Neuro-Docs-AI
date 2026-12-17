import logging
from fastapi import UploadFile

from Configuration.config import settings
from Services.MockInterview.generateService import generateInterviewQuestions
from Utils.responceHelper import errorResponse, successResponse

logger = logging.getLogger(__name__)
CHUNK_READ_BYTES = 1024 * 1024  # 1 MB


async def handleGenerateInterview(
    file: UploadFile,
    difficulty: str,
    numQuestions: int,
    userId: str,
):
    # ── 1. Validate filename ──
    if not file.filename:
        return errorResponse(
            400,
            "Please select a valid file before starting the interview.",
            displayUi=True,
        )

    # ── 2. Read bytes incrementally (bounded by max_file_size_bytes = 12 MB) ──
    limit = settings.max_file_size_bytes
    chunks: list[bytes] = []
    totalSize = 0

    while True:
        chunk = await file.read(CHUNK_READ_BYTES)
        if not chunk:
            break
        totalSize += len(chunk)
        if totalSize > limit:
            return errorResponse(
                statusCode=413,
                message=(
                    f"This file is too large. Please upload a file under "
                    f"{limit / 1024 / 1024:.0f} MB."
                ),
                displayUi=True,
            )
        chunks.append(chunk)

    fileBytes = b"".join(chunks)
    if not fileBytes:
        return errorResponse(
            400,
            "No readable content was found in this document. Please upload a file with content and try again.",
            displayUi=True,
        )

    # ── 3. Generate questions & persist interview session ──
    try:
        result = await generateInterviewQuestions(
            fileBytes=fileBytes,
            fileName=file.filename,
            userId=userId,
            difficulty=difficulty.strip().lower(),
            numQuestions=numQuestions,
        )
    except ValueError as e:
        return errorResponse(422, str(e), displayUi=True)
    except RuntimeError:
        logger.exception("Mock interview generation runtime error")
        return errorResponse(
            502,
            "We couldn’t generate interview questions right now. Please try again.",
            displayUi=True,
        )
    except Exception:
        logger.exception("Unexpected error in handleGenerateInterview")
        return errorResponse(500, "Internal server error", displayUi=False)

    return successResponse(
        statusCode=200,
        message="Interview questions generated successfully",
        displayUi=False,
        data=result,
    )
