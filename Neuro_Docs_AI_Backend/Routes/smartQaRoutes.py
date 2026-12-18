from typing import Optional
from fastapi import APIRouter, Depends, File, Query, UploadFile

from Controllers.SmartQa.setDocController import handleSetDoc
from Controllers.SmartQa.promptController import handlePrompt
from Controllers.SmartQa.getChatsController import handleGetChats
from Controllers.SmartQa.getChatHistoryController import handleGetChatHistory
from Controllers.SmartQa.delDocController import handleDelDoc
from Controllers.SmartQa.downDocController import handleDownDoc
from Controllers.SmartQa.webLinkController import handleWebLink
from Controllers.SmartQa.youtubeController import handleYoutube

from Models.smartQaModels import PromptRequest, WebLinkRequest, YoutubeRequest
from Dependencies.verifyAuthToken import verifyToken


router = APIRouter(prefix="/smart-qa", tags=["smart-qa"])

@router.post("/set-doc")
async def setDocRoute(
    file: UploadFile = File(..., description="PDF, DOCX, TXT, or MD"),
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleSetDoc(file=file, userId=userId)


@router.post("/prompt/{docId}")
async def promptRoute(
    docId: str,
    request: PromptRequest,
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handlePrompt(docId=docId, request=request, userId=userId)


@router.get("/get-chats")
async def getChatsRoute(
    limit: int = Query(5, ge=1, le=50, description="Number of chats per page (default 5)"),
    cursor: Optional[str] = Query(None, description="Last chat ID from the previous page"),
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleGetChats(userId=userId, limit=limit, cursor=cursor)


@router.get("/get-chat-history/{docId}")
async def getChatHistoryRoute(
    docId: str,
    limit: int = Query(5, ge=1, le=50, description="Number of history turns per page (default 5)"),
    cursor: Optional[str] = Query(None, description="Last turn ID from the previous page"),
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleGetChatHistory(
        docId=docId,
        userId=userId,
        limit=limit,
        cursor=cursor,
    )


@router.delete("/del-doc/{docId}")
async def delDocRoute(
    docId: str,
    user: dict = Depends(verifyToken),
):
    
    userId = user["uid"]
    return await handleDelDoc(docId=docId, userId=userId)

@router.get("/down-doc/{docId}")
async def downDocRoute(
    docId: str,
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleDownDoc(docId=docId, userId=userId)

@router.post("/web-link")
async def webLinkRoute(
    request: WebLinkRequest,
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleWebLink(request=request, userId=userId)


@router.post("/youtube")
async def youtubeRoute(
    request: YoutubeRequest,
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleYoutube(request=request, userId=userId)