import re

from google.cloud import firestore

from Configuration.config import settings
from Configuration.gemini_client import get_gemini_main_client
from Prompts.createEvaluationPrompt import createEvaluationPrompt
from Utils.firestoreHelpers import updateDoc
from Utils.mockInterviewHelper import (
    buildContext,
    getOwnedInterview,
    parseJsonObject,
    retrieveChunks,
)


def _normaliseEvaluation(payload: dict) -> dict:
    rawScore = payload.get("score")
    try:
        score = float(rawScore)
    except (TypeError, ValueError):
        match = re.search(r"-?\d+(?:\.\d+)?", str(rawScore or ""))
        if not match:
            raise RuntimeError("Gemini returned a non-numeric score")
        score = float(match.group(0))

    score = max(0.0, min(10.0, round(score * 2) / 2))

    correctness = str(payload.get("correctness", "")).strip().lower()
    correctness = re.sub(r"[_-]+", " ", correctness)
    if correctness in {"partial", "partially correct"}:
        correctness = "partial"
    elif correctness in {"correct", "fully correct"}:
        correctness = "correct"
    elif correctness in {"incorrect", "wrong", "not correct"}:
        correctness = "incorrect"
    else:
        correctness = "correct" if score >= 8 else "partial" if score >= 5 else "incorrect"

    feedback = str(payload.get("feedback", "")).strip()
    if not feedback:
        raise RuntimeError("Gemini returned empty feedback")

    def _stringList(key: str) -> list[str]:
        value = payload.get(key)
        if not isinstance(value, list):
            return []
        return [str(item).strip() for item in value if str(item).strip()]

    return {
        "score": score,
        "maxScore": 10,
        "correctness": correctness,
        "feedback": feedback,
        "matchedPoints": _stringList("matchedPoints"),
        "missingPoints": _stringList("missingPoints"),
        "referenceAnswer": str(payload.get("referenceAnswer", "")).strip(),
    }


async def evaluateInterviewAnswer(
    interviewId: str,
    userId: str,
    question: str,
    userAnswer: str,
) -> dict:
    # ── 1. Verify interview ownership & read dedicated Pinecone namespace ──
    interview = await getOwnedInterview(interviewId, userId)
    existingEvaluations = list(interview.get("evaluations") or [])
    totalQuestions = int(interview.get("totalQuestions") or 0)
    if interview.get("status") == "completed" or (totalQuestions > 0 and len(existingEvaluations) >= totalQuestions):
        raise ValueError("This interview session is already completed.")

    namespace = interview.get("namespace")
    if not namespace:
        raise RuntimeError(f"Interview {interviewId} has no namespace stored")
    fileName = interview.get("fileName") or "document"

    # ── 2. Retrieve the most relevant document chunks for this question ──
    chunks = await retrieveChunks(namespace, [question], topK=8)
    if not chunks:
        raise RuntimeError("No document content found to evaluate this answer")

    context = buildContext(chunks)

    # ── 3. Build prompt ──
    prompt = createEvaluationPrompt(
        fileName=fileName,
        question=question,
        userAnswer=userAnswer,
        context=context,
    )

    # ── 4. Generate evaluation ──
    try:
        response = await get_gemini_main_client().aio.models.generate_content(
            model=settings.llm_model,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
    except Exception as e:
        raise RuntimeError(f"LLM evaluation failed: {e}") from e

    rawText = (response.text or "").strip()
    if not rawText:
        raise RuntimeError("Gemini returned an empty evaluation")

    # ── 5. Parse + validate ──
    payload = parseJsonObject(rawText)
    evaluation = _normaliseEvaluation(payload)

    # ── 6. Update MockInterviews session in Firestore ──
    existingEvaluations = list(interview.get("evaluations") or [])
    existingEvaluations.append({
        "question": question,
        "userAnswer": userAnswer,
        **evaluation,
    })

    overallScore = round(
        sum(float(item.get("score", 0.0)) for item in existingEvaluations)
        / len(existingEvaluations),
        1,
    )
    totalQuestions = int(interview.get("totalQuestions") or len(existingEvaluations))
    status = "completed" if len(existingEvaluations) >= totalQuestions else "in_progress"

    try:
        await updateDoc("MockInterviews", interviewId, {
            "evaluations": existingEvaluations,
            "overallScore": overallScore,
            "status": status,
            "updatedAt": firestore.SERVER_TIMESTAMP,
        })
    except Exception as e:
        raise RuntimeError(f"Failed to update mock interview session: {e}") from e

    return {
        **evaluation,
        "overallScore": overallScore,
        "status": status,
    }
