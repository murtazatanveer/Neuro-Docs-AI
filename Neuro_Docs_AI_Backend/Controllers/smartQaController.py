from fastapi import UploadFile

from Services.smartQaService import ingestDocument,answerPrompt
from Utils.fileUtils import validateFile, validateFileSize
from Utils.responceHelper import successResponse, errorResponse

from Models.smartQaModels import PromptRequest

async def handleSetDoc(file: UploadFile, userId: str):
    

    # ── 1. Validate extension ──
    try:
        validateFile(file)
    except Exception as e:
        return errorResponse(
            statusCode=getattr(e, "status_code", 400),
            message=getattr(e, "detail", "Invalid File"),
            displayUi=True
        )

    # ── 2. Read bytes ──
    contents = await file.read()
    if not contents:
        return errorResponse(400, "Empty file",displayUi=True)

    # ── 3. Validate file size ──
    try:
        validateFileSize(contents)
    except Exception as e:
        return errorResponse(
            statusCode=getattr(e, "status_code", 413),
            message=getattr(e, "detail", "Invalid File or File Size is too large"),
            displayUi=True
        )

    # ── 4. Ingest ──
    try:
        result = await ingestDocument(
            fileBytes=contents,
            fileName=file.filename,
            userId=userId,
        )
    except ValueError as e:
        return errorResponse(422, str(e),displayUi=True)
    except RuntimeError as e:
        return errorResponse(500, str(e),displayUi=False)
    except Exception as e:
       
        return errorResponse(
            statusCode=500,
            message=f"Unexpected error: {type(e).__name__}: {e}",
            displayUi=False
        )

    # ── 5. Success ──
    return successResponse(
        statusCode=200,
        message="Document Uploaded",
        displayUi=True,
        data={
            "fileName": result["fileName"],
            "serialNo": result["serialNo"],
            "storagePath": result["storagePath"],
            "namespace": result["namespace"],
            "fileSizeBytes": result["fileSizeBytes"],
            "totalWords": result["totalWords"],
            "totalChunks": result["totalChunks"],
            "documentId": result["documentId"],
        },
    )


async def handlePrompt(docId: str, request: PromptRequest, userId: str):
   
    # ── Validate ──
    if not request.userPrompt or not request.userPrompt.strip():
        return errorResponse(400, "Empty user prompt",displayUi=True)

    # ── Call service ──
    try:
        result = await answerPrompt(
            userPrompt=request.userPrompt.strip(),
            docId=docId,
            userId=userId,
        )
    except ValueError as e:
        return errorResponse(404, str(e))
    except RuntimeError as e:
        return errorResponse(500, str(e))
    except Exception as e:
        return errorResponse(
            statusCode=500,
            message=f"Unexpected error: {type(e).__name__}: {e}",
            displayUi=False
        )

    # ── Success ──
    return successResponse(
        statusCode=200,
        message="Answer generated successfully",
        displayUi=False,
        data={
            "answer": result["answer"],
            "routingQuery": result["routingQuery"],
            "chunksUsed": result["chunksUsed"],
            "namespace": result["namespace"],
            "documentId": result["documentId"],
        },
    )