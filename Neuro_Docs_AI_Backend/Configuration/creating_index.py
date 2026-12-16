import asyncio
from pinecone import ServerlessSpec

from Configuration.pinecone_client import get_pinecone_client, close_pinecone_client
from Configuration.config import settings


_index = None
_index_lock: asyncio.Lock | None = None


async def getIndex(dimension: int = 3072):
    """Return the global async Pinecone index handle (cached)."""
    global _index, _index_lock

    if _index is not None:
        return _index

    if _index_lock is None:
        _index_lock = asyncio.Lock()

    async with _index_lock:
        if _index is not None:
            return _index

        pc = get_pinecone_client()
        index_list = await pc.list_indexes()
        existing = [i.name for i in index_list]

        if settings.index_name not in existing:
            await pc.create_index(
                name=settings.index_name,
                dimension=dimension,
                metric="cosine",
                spec=ServerlessSpec(cloud=settings.cloud, region=settings.region),
            )
            while not (await pc.describe_index(settings.index_name)).status["ready"]:
                await asyncio.sleep(2)

        _index = await pc.index(settings.index_name)
        return _index


async def closeIndex() -> None:
    """Close the cached Pinecone data-plane index and control-plane client."""
    global _index
    if _index is not None:
        await _index.close()
        _index = None
    await close_pinecone_client()