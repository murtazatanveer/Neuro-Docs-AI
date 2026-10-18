import asyncio
import itertools

from google.api_core.exceptions import ResourceExhausted
from tenacity import (
    retry,
    wait_exponential,
    stop_after_attempt,
    retry_if_exception_type,
)

from Configuration.config import settings
from Configuration.gemini_client import gemini_clients

# CONFIG
BATCH_SIZE = 10        

# Round-robin key cycler
_client_cycler = itertools.cycle(range(len(gemini_clients)))

# PRIVATE — single batch with retry
@retry(
    retry=retry_if_exception_type(ResourceExhausted),
    wait=wait_exponential(multiplier=2, min=2, max=60),
    stop=stop_after_attempt(5),
    reraise=True,
)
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
   
    if not texts:
        return []

    # 1. Split into batches of 10
    batches = [
        texts[i:i + BATCH_SIZE]
        for i in range(0, len(texts), BATCH_SIZE)
    ]

    # 2. Assign a client to each batch and build coroutines
    tasks = []
    for batch in batches:
        client = gemini_clients[next(_client_cycler)]
        tasks.append(_embed_single_batch(client, batch, task_type))

    # 3. Fire ALL batches simultaneously
    batch_results = await asyncio.gather(*tasks)

    # 4. Flatten preserving original order
    return [vec for batch in batch_results for vec in batch]