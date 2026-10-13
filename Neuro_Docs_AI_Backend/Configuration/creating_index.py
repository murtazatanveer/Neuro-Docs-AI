import asyncio
from pinecone import ServerlessSpec

from Configuration.pinecone_client import pc     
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