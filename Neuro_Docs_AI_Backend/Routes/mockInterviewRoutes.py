from typing import Optional
from fastapi import APIRouter, Depends, File, Form, Query, UploadFile

from Controllers.MockInterview.generateController import handleGenerateInterview
from Controllers.MockInterview.evaluateController import handleEvaluateAnswer
from Controllers.MockInterview.getInterviewsController import handleGetInterviews
from Controllers.MockInterview.getInterviewController import handleGetInterview
from Dependencies.verifyAuthToken import verifyToken
from Models.mockInterviewModels import Difficulty, EvaluateAnswerRequest

router = APIRouter(prefix="/mock-interview", tags=["mock-interview"])


@router.post("/generate")
async def generateInterviewRoute(
    file: UploadFile = File(..., description="Single source document (PDF, DOCX, TXT, or MD, max 12 MB)"),
    difficulty: Difficulty = Form(..., description="Question difficulty: easy, medium, hard, or mixed"),
    numQuestions: int = Form(5, ge=1, le=20, description="Number of interview questions to generate (1-20)"),
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleGenerateInterview(
        file=file,
        difficulty=difficulty,
        numQuestions=numQuestions,
        userId=userId,
    )


@router.post("/evaluate")
async def evaluateAnswerRoute(
    request: EvaluateAnswerRequest,
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleEvaluateAnswer(request=request, userId=userId)


@router.get("/get-interviews")
async def getInterviewsRoute(
    limit: int = Query(5, ge=1, le=50, description="Number of interviews per page (default 5)"),
    cursor: Optional[str] = Query(None, description="Last interview docId from the previous page"),
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleGetInterviews(userId=userId, limit=limit, cursor=cursor)


@router.get("/get-interview/{interviewId}")
async def getInterviewRoute(
    interviewId: str,
    user: dict = Depends(verifyToken),
):
    userId = user["uid"]
    return await handleGetInterview(interviewId=interviewId, userId=userId)
