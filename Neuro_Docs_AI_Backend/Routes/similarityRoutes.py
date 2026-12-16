from fastapi import APIRouter, Depends, File, UploadFile

from Controllers.Similarity.compareController import handleCompare
from Dependencies.verifyAuthToken import verifyToken

router = APIRouter(prefix="/similarity", tags=["similarity"])


@router.post("/compare")
async def compareRoute(
    files: list[UploadFile] = File(..., description="2 to 5 documents (PDF, DOCX, TXT, or MD)"),
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleCompare(files=files, userId=userId)
