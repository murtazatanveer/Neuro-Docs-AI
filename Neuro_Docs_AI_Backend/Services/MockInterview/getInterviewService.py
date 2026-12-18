from Utils.mockInterviewHelper import getOwnedInterview
from Utils.timestampUtils import toIso


async def fetchInterviewById(interviewId: str, userId: str) -> dict:
    """Fetch a single mock interview owned by userId with full session state."""
    interview = await getOwnedInterview(interviewId, userId)

    return {
        "docId": interviewId,
        "fileName": interview.get("fileName", ""),
        "difficulty": interview.get("difficulty", ""),
        "totalQuestions": int(interview.get("totalQuestions") or 0),
        "questions": list(interview.get("questions") or []),
        "evaluations": list(interview.get("evaluations") or []),
        "overallScore": float(interview.get("overallScore") or 0.0),
        "status": interview.get("status", "in_progress"),
        "updatedAt": toIso(interview.get("updatedAt")),
    }
