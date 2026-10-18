from pathlib import Path
from functools import lru_cache
import os

from pydantic_settings import BaseSettings, SettingsConfigDict
from pinecone import AsyncPinecone

CONFIG_DIR = Path(__file__).resolve().parent
ENV_FILE = CONFIG_DIR / ".env"


# ═══════════════════════════════════════════════════════════════
# SETTINGS
# ═══════════════════════════════════════════════════════════════
class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # App
    app_env: str
    log_level: str

    # Gemini — 5 rotation keys + 1 main key
    gemini_api_key_1: str
    gemini_api_key_2: str
    gemini_api_key_3: str
    gemini_api_key_4: str
    gemini_api_key_5: str
    gemini_main_api_key: str

    embedding_model: str
    llm_model: str

    # Pinecone
    pinecone_api_key: str
    index_name: str
    cloud: str
    region: str

    # Firebase
    firebase_project_id: str
    firebase_credentials_path: str

    # Firestore
    firestore_database: str = "(default)"
    firestore_emulator_host: str | None = None

    # Supabase
    supabase_url: str
    supabase_key: str
    supabase_bucket: str

    # Upload limits
    max_file_size_bytes: int
    max_chunks_per_source: int


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()


# ═══════════════════════════════════════════════════════════════
# CONVENIENCE ALIASES
# ═══════════════════════════════════════════════════════════════
EMBEDDING_MODEL = settings.embedding_model
LLM_MODEL = settings.llm_model


# ═══════════════════════════════════════════════════════════════
# PINECONE CLIENT
# ═══════════════════════════════════════════════════════════════
pc = AsyncPinecone(api_key=settings.pinecone_api_key)

INDEX_NAME = settings.index_name
CLOUD = settings.cloud
REGION = settings.region


# ═══════════════════════════════════════════════════════════════
# GOOGLE CREDENTIALS
# ═══════════════════════════════════════════════════════════════
def _resolve_creds_path(path_str: str) -> Path:
    p = Path(path_str)
    if not p.is_absolute():
        p = CONFIG_DIR / p
    return p.resolve()


def _apply_env() -> None:
    path = _resolve_creds_path(settings.firebase_credentials_path)
    if not path.exists():
        raise FileNotFoundError(
            f"Service account file not found: {path}\n"
            f"Check FIREBASE_CREDENTIALS_PATH in {ENV_FILE}"
        )
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = str(path)

    if settings.firestore_emulator_host:
        os.environ["FIRESTORE_EMULATOR_HOST"] = settings.firestore_emulator_host


_apply_env()