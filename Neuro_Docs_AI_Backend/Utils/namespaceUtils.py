def buildNamespace(userId: str, serialNo: str) -> str:
    """Pinecone namespace: {userId}_{serialNo}."""
    return f"{userId}_{serialNo}"


def buildStoragePath(userId: str, serialNo: str) -> str:
    """Supabase storage path: {userId}/{serialNo}."""
    return f"{userId}/{serialNo}"