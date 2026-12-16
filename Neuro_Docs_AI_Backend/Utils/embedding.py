import asyncio
import itertools

from Configuration.config import settings
from Configuration.gemini_client import get_gemini_clients

# CONFIG
BATCH_SIZE = 10

# Round-robin key cycler (initialized lazily on first call)
_client_cycler: itertools.cycle | None = None


async def _embed_single_batch(
    client,
    batch_texts: list[str],
    task_type: str,
) -> list[list[float]]:
    """Embed ONE batch (max 10 chunks) using a specific Gemini client."""
    response = await client.aio.models.embed_content(
        model=settings.embedding_model,
        contents=batch_texts,
        config={"task_type": task_type},
    )
    return [e.values for e in response.embeddings]


# PUBLIC — embedBatch (Approach 3)
async def embedBatch(
    texts: list[str],
    task_type: str = "RETRIEVAL_DOCUMENT",
) -> list[list[float]]:
    global _client_cycler

    if not texts:
        return []

    clients = get_gemini_clients()
    if _client_cycler is None:
        _client_cycler = itertools.cycle(range(len(clients)))

    # 1. Split into batches of 10
    batches = [
        texts[i:i + BATCH_SIZE]
        for i in range(0, len(texts), BATCH_SIZE)
    ]

    # 2. Assign a client to each batch and build coroutines
    tasks = []
    for batch in batches:
        client = clients[next(_client_cycler)]
        tasks.append(_embed_single_batch(client, batch, task_type))

    # 3. Fire ALL batches simultaneously
    batch_results = await asyncio.gather(*tasks)

    # 4. Flatten preserving original order
    return [vec for batch in batch_results for vec in batch]