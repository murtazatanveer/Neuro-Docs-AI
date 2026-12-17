from typing import Literal

from pydantic import BaseModel, Field, field_validator

Difficulty = Literal["easy", "medium", "hard", "mixed"]


class EvaluateAnswerRequest(BaseModel):
    interviewId: str = Field(
        ...,
        min_length=1,
        description="Firestore MockInterviews session ID returned by /mock-interview/generate",
    )
    question: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="The interview question that was asked",
    )
    userAnswer: str = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="The candidate's answer (typed or transcribed from voice)",
    )

    @field_validator("interviewId", "question", "userAnswer")
    @classmethod
    def _stripText(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("field cannot be empty")
        return value
