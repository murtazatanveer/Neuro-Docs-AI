from pydantic import BaseModel, Field


class PromptRequest(BaseModel):
    userPrompt: str = Field(..., min_length=1, max_length=2000,description="Enter Prompt")