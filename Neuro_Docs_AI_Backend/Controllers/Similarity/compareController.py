import logging
from fastapi import UploadFile

from Configuration.config import settings
from Services.Similarity.compareService import compareUploadedDocuments
from Utils.responceHelper import errorResponse, successResponse

logger = logging.getLogger(__name__)

MIN_FILES = settings.similarity_min_files
MAX_FILES = settings.similarity_max_files
CHUNK_READ_BYTES = 1024 * 1024  # 1 MB
MAX_TOTAL_UPLOAD_BYTES = settings.similarity_max_total_upload_bytes


async def handleCompare(files: list[UploadFile], userId: str):
    # ── 1. Validate file count ──
    if not files or len(files) < MIN_FILES or len(files) > MAX_FILES:
        return errorResponse(
            statusCode=400,
            message=f"Please upload between {MIN_FILES} and {MAX_FILES} documents to compare.",
            displayUi=True,
        )

    # ── 2. Read all files with per-file (12 MB) and total (25 MB) caps ──
    perFileLimit = settings.max_file_size_bytes
    totalBytesRead = 0
    payloads: list[dict] = []

    for upload in files:
        if not upload.filename:
            return errorResponse(
                400,
                "One of your uploaded files is missing a name. Please try uploading again.",
                displayUi=True,
            )

        fileChunks: list[bytes] = []
        fileSize = 0

        while True:
            chunk = await upload.read(CHUNK_READ_BYTES)
            if not chunk:
                break
            fileSize += len(chunk)
            totalBytesRead += len(chunk)

            if fileSize > perFileLimit:
                return errorResponse(
                    statusCode=413,
                    message=(
                        f"'{upload.filename}' is too large. Each file must be under "
                        f"{perFileLimit / 1024 / 1024:.0f} MB."
                    ),
                    displayUi=True,
                )

            if totalBytesRead > MAX_TOTAL_UPLOAD_BYTES:
                return errorResponse(
                    statusCode=413,
                    message=(
                        f"The selected files are too large together. Please keep the total size under "
                        f"{MAX_TOTAL_UPLOAD_BYTES / 1024 / 1024:.0f} MB."
                    ),
                    displayUi=True,
                )

            fileChunks.append(chunk)

        fileBytes = b"".join(fileChunks)
        if not fileBytes:
            return errorResponse(
                statusCode=400,
                message=f"'{upload.filename}' appears to be empty. Please upload files with readable content.",
                displayUi=True,
            )

        payloads.append({
            "fileName": upload.filename,
            "fileBytes": fileBytes,
        })

    # ── 3. Compare & persist report ──
    try:
        result = await compareUploadedDocuments(files=payloads, userId=userId)
    except ValueError as e:
        return errorResponse(statusCode=422, message=str(e), displayUi=True)
    except RuntimeError:
        logger.exception("Document similarity runtime error")
        return errorResponse(statusCode=500, message="Internal server error", displayUi=False)
    except Exception:
        logger.exception("Unexpected error in handleCompare")
        return errorResponse(statusCode=500, message="Internal server error", displayUi=False)

    return successResponse(
        statusCode=200,
        message="Documents compared successfully",
        displayUi=False,
        data=result,
    )
