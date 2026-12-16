import logging
import re
from urllib.parse import quote

from fastapi import Response

from Services.SmartQa.downDocService import downloadDocument
from Utils.responceHelper import errorResponse

logger = logging.getLogger(__name__)


async def handleDownDoc(docId: str, userId: str):
    try:
        result = await downloadDocument(docId=docId, userId=userId)
    except ValueError as e:
        return errorResponse(404, str(e))
    except RuntimeError:
        logger.exception("Document download runtime error")
        return errorResponse(500, "Internal server error")
    except Exception:
        logger.exception("Unexpected error in handleDownDoc")
        return errorResponse(500, "Internal server error", displayUi=False)

    fileName = result["fileName"] or "document"

    # Sanitize — remove characters that could inject headers or break paths
    safeName = fileName.replace('"', "").replace("\r", "").replace("\n", "")
    # ASCII-only fallback for the legacy filename="..." parameter (latin-1 header safe)
    asciiName = re.sub(r"[^\x20-\x7E]|[/\\;]", "_", safeName).strip() or "document"

    # UTF-8 encode for the filename* parameter (handles spaces, accents, Unicode)
    utf8Name = quote(safeName)

    return Response(
        content=result["fileBytes"],
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": (
                f"attachment; "
                f'filename="{asciiName}"; '
                f"filename*=UTF-8''{utf8Name}"
            ),
        },
    )