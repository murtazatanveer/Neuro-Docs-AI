import logging
from typing import Optional

from Services.MockInterview.getInterviewsService import fetchUserInterviews
from Utils.responceHelper import successResponse, errorResponse

logger = logging.getLogger(__name__)


async def handleGetInterviews(
    userId: str,
    limit: int = 5,
    cursor: Optional[str] = None,
):
    try:
        interviews, nextCursor, hasMore = await fetchUserInterviews(
            userId=userId,
            limit=limit,
            cursor=cursor,
        )
    except ValueError as e:
        return errorResponse(
            statusCode=400,
            message=str(e),
            displayUi=False,
        )
    except Exception:
        logger.exception("Failed to fetch mock interviews")
        return errorResponse(
            statusCode=500,
            message="Internal server error",
            displayUi=False,
        )

    return successResponse(
        statusCode=200,
        message=f"Fetched {len(interviews)} interview(s)",
        displayUi=False,
        data={
            "interviews": interviews,
            "count": len(interviews),
            "nextCursor": nextCursor,
            "hasMore": hasMore,
        },
    )
