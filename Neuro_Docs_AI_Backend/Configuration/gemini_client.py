from google import genai

from Configuration.config import settings


# 5 ROTATION KEYS (for embeddings)
GEMINI_API_KEYS = [
    settings.gemini_api_key_1,
    settings.gemini_api_key_2,
    settings.gemini_api_key_3,
    settings.gemini_api_key_4,
    settings.gemini_api_key_5,
]

if not GEMINI_API_KEYS or any(not k for k in GEMINI_API_KEYS):
    raise RuntimeError("❌ One or more rotation Gemini API keys are missing in .env")

gemini_clients = [genai.Client(api_key=k) for k in GEMINI_API_KEYS]


# MAIN KEY (for LLM generation)
if not settings.gemini_main_api_key:
    raise RuntimeError("❌ GEMINI_MAIN_API_KEY is missing in .env")

gemini_main_client = genai.Client(api_key=settings.gemini_main_api_key)