import logging
from fastapi import UploadFile

from Configuration.config import settings
from Services.SmartQa.setDocService import ingestDocument
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)
CHUNK_READ_BYTES = 1024 * 1024  # 1 MB


async def handleSetDoc(file: UploadFile, userId: str):

    # ── 0. Validate filename ──
    if not file.filename:
        return errorResponse(400, "Missing file name.", displayUi=True)

    # ── 1. Read bytes incrementally (bounded by max_file_size_bytes) ──
    limit = settings.max_file_size_bytes
    chunks: list[bytes] = []
    total_size = 0

    while True:
        chunk = await file.read(CHUNK_READ_BYTES)
        if not chunk:
            break
        total_size += len(chunk)
        if total_size > limit:
            return errorResponse(
                statusCode=413,
                message=(
                    f"This file is too large. Please upload a file under {limit / 1024 / 1024:.0f} MB."
                ),
                displayUi=True,
            )
        chunks.append(chunk)

    contents = b"".join(chunks)
    if not contents:
        return errorResponse(
            400,
            "No readable content was found in this document. Please upload a file with content and try again.",
            displayUi=True,
        )

    # ── 2. Ingest ──
    try:
        await ingestDocument(
            fileBytes=contents,
            fileName=file.filename,
            userId=userId,
        )
    except ValueError as e:
        return errorResponse(422, str(e), displayUi=True)
    except RuntimeError:
        logger.exception("Document ingestion runtime error")
        return errorResponse(500, "Internal server error", displayUi=False)
    except Exception:
        logger.exception("Unexpected error in handleSetDoc")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
            displayUi=False,
        )

    # ── 4. Success ──
    return successResponse(
        statusCode=200,
        message="Document Uploaded",
        displayUi=True,
    )
