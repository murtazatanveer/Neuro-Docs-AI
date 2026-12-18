from pathlib import Path
from functools import lru_cache
import json
import os
import tempfile

from pydantic_settings import BaseSettings, SettingsConfigDict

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
    embedding_dimension: int = 3072
    llm_model: str

    # Pinecone
    pinecone_api_key: str
    index_name: str
    cloud: str
    region: str

    # Firebase
    firebase_project_id: str
    firebase_credentials_path: str | None = None
    firebase_credentials_json: str | None = None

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

    # CORS
    cors_origins: list[str] = ["http://localhost:5173"]

    # Similarity Comparison Tunables
    similarity_min_files: int = 2
    similarity_max_files: int = 5
    similarity_max_total_upload_bytes: int = 25 * 1024 * 1024
    similarity_max_total_chunks: int = 325
    similarity_min_section_score: float = 0.80
    similarity_floor: float = 0.75
    similarity_ceiling: float = 0.98


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()


# ═══════════════════════════════════════════════════════════════
# GOOGLE CREDENTIALS
# ═══════════════════════════════════════════════════════════════
_RESOLVED_CREDS_FILE: Path | None = None


def _resolve_creds_path(path_str: str | None = None) -> Path:
    global _RESOLVED_CREDS_FILE

    if settings.firebase_credentials_json:
        if _RESOLVED_CREDS_FILE and _RESOLVED_CREDS_FILE.exists():
            return _RESOLVED_CREDS_FILE
        # Validate JSON and write to a temp file for Google SDKs
        parsed = json.loads(settings.firebase_credentials_json)
        tmp_path = Path(tempfile.gettempdir()) / "neuro-docs-firebase-sa.json"
        tmp_path.write_text(json.dumps(parsed), encoding="utf-8")
        try:
            os.chmod(tmp_path, 0o600)
        except OSError:
            pass
        _RESOLVED_CREDS_FILE = tmp_path
        return tmp_path

    raw = path_str or settings.firebase_credentials_path
    if not raw:
        raise ValueError(
            "Set either FIREBASE_CREDENTIALS_JSON or FIREBASE_CREDENTIALS_PATH"
        )
    p = Path(raw)
    if not p.is_absolute():
        p = CONFIG_DIR / p
    return p.resolve()


def _apply_env() -> None:
    path = _resolve_creds_path(settings.firebase_credentials_path)
    if not path.exists():
        raise FileNotFoundError(
            f"Service account file not found: {path}\n"
            f"Check FIREBASE_CREDENTIALS_PATH or FIREBASE_CREDENTIALS_JSON in {ENV_FILE}"
        )
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = str(path)

    if settings.firestore_emulator_host:
        os.environ["FIRESTORE_EMULATOR_HOST"] = settings.firestore_emulator_host


_apply_env()