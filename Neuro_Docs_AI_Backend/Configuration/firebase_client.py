
from typing import Optional, Any

import firebase_admin
from firebase_admin import credentials, auth

from Configuration.config import settings, _resolve_creds_path


_app: Optional[firebase_admin.App] = None


def get_firebase_app() -> firebase_admin.App:
    global _app
    if _app is not None:
        return _app

    creds_path = _resolve_creds_path(settings.firebase_credentials_path)
    if not creds_path.exists():
        raise FileNotFoundError(f"Firebase credentials not found: {creds_path}")

    cred = credentials.Certificate(str(creds_path))
    _app = firebase_admin.initialize_app(
        cred,
        {"projectId": settings.firebase_project_id},
    )
    return _app


def get_auth() -> Any:
    get_firebase_app()
    return auth