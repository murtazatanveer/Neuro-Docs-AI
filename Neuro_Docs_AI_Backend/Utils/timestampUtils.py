

def toIso(value) -> str | None:
    """Convert a Firestore timestamp to an ISO 8601 string."""
    if value is None:
        return None
    try:
        return value.isoformat()
    except AttributeError:
        return str(value)