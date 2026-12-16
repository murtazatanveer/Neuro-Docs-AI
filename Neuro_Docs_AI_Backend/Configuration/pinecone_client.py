from pinecone import AsyncPinecone

from Configuration.config import settings

_pc: AsyncPinecone | None = None


def get_pinecone_client() -> AsyncPinecone:
    """Return the singleton AsyncPinecone control-plane client."""
    global _pc
    if _pc is None:
        _pc = AsyncPinecone(api_key=settings.pinecone_api_key)
    return _pc


async def close_pinecone_client() -> None:
    """Close the AsyncPinecone control-plane client if initialized."""
    global _pc
    if _pc is not None:
        await _pc.close()
        _pc = None