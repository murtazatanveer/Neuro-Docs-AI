
import traceback
from urllib.parse import quote

from fastapi import Response

from Services.downDocService import downloadDocument
from Utils.responceHelper import errorResponse


async def handleDownDoc(docId: str, userId: str):
    """Download a document and return its bytes with the original filename."""
    try:
        result = await downloadDocument(docId=docId, userId=userId)
    except ValueError as e:
        return errorResponse(404, str(e), displayUi=False)
    except RuntimeError as e:
        return errorResponse(500, str(e), displayUi=False)
    except Exception as e:
        traceback.print_exc()
        return errorResponse(500, f"Unexpected error: {type(e).__name__}: {e}", displayUi=False)

    fileName = result["fileName"] or "document"

    # Sanitize — remove characters that could inject headers
    safeName = fileName.replace('"', "").replace("\r", "").replace("\n", "")

    # UTF-8 encode for the filename* parameter (handles spaces, accents, etc.)
    utf8Name = quote(safeName)

    return Response(
        content=result["fileBytes"],
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": (
                f"attachment; "
                f'filename="{safeName}"; '
                f"filename*=UTF-8''{utf8Name}"
            ),
        },
    )