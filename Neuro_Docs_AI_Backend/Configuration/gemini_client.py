from google import genai

from Configuration.config import settings

_gemini_clients: list[genai.Client] | None = None
_gemini_main_client: genai.Client | None = None


def get_gemini_clients() -> list[genai.Client]:
    """Return the 5 rotation Gemini clients (lazy singleton, for embeddings)."""
    global _gemini_clients
    if _gemini_clients is not None:
        return _gemini_clients

    keys = [
        settings.gemini_api_key_1,
        settings.gemini_api_key_2,
        settings.gemini_api_key_3,
        settings.gemini_api_key_4,
        settings.gemini_api_key_5,
    ]
    if not keys or any(not k for k in keys):
        raise RuntimeError("❌ One or more rotation Gemini API keys are missing in .env")

    _gemini_clients = [genai.Client(api_key=k) for k in keys]
    return _gemini_clients


def get_gemini_main_client() -> genai.Client:
    """Return the main Gemini client (lazy singleton, for LLM generation)."""
    global _gemini_main_client
    if _gemini_main_client is not None:
        return _gemini_main_client

    if not settings.gemini_main_api_key:
        raise RuntimeError("❌ GEMINI_MAIN_API_KEY is missing in .env")

    _gemini_main_client = genai.Client(api_key=settings.gemini_main_api_key)
    return _gemini_main_client


async def close_gemini_clients() -> None:
    """Close all initialized Gemini async sessions."""
    global _gemini_clients, _gemini_main_client

    if _gemini_clients is not None:
        for client in _gemini_clients:
            await client.aio.aclose()
        _gemini_clients = None

    if _gemini_main_client is not None:
        await _gemini_main_client.aio.aclose()
        _gemini_main_client = None