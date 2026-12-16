from pydantic import BaseModel, Field, HttpUrl

class PromptRequest(BaseModel):
    userPrompt: str = Field(..., min_length=1, max_length=2000,description="Enter Prompt")

class WebLinkRequest(BaseModel):
    url: HttpUrl = Field(..., description="Full URL of the webpage to ingest")

class YoutubeRequest(BaseModel):
    url: HttpUrl = Field(..., description="Full URL of the YouTube video to ingest")