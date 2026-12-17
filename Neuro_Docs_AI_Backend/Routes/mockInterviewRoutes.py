from fastapi import APIRouter, Depends, File, Form, UploadFile

from Controllers.MockInterview.generateController import handleGenerateInterview
from Controllers.MockInterview.evaluateController import handleEvaluateAnswer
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
