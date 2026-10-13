from google.cloud import firestore

from Configuration.config import settings


_db: firestore.AsyncClient | None = None


def get_db() -> firestore.AsyncClient:
    """Return a singleton async Firestore client."""
    global _db
    if _db is None:
        _db = firestore.AsyncClient(
            project=settings.firebase_project_id,
            database=settings.firestore_database,
        )
    return _db


async def close_db() -> None:
  
    global _db
    if _db is not None:
        close = getattr(_db, "close", None)
        if callable(close):
            result = close()
            if hasattr(result, "__await__"):
                await result
        _db = None