from Configuration.config import settings
from Configuration.gemini_client import gemini_client

MAX_BATCH_SIZE = 100

async def embedBatch(
    texts: list[str],
    task_type: str = "RETRIEVAL_DOCUMENT",
) -> list[list[float]]:
   
    if not texts:
        return []

    all_vectors: list[list[float]] = []

    for i in range(0, len(texts), MAX_BATCH_SIZE):
        batch = texts[i:i + MAX_BATCH_SIZE]

        response = await gemini_client.aio.models.embed_content(
            model=settings.embedding_model,
            contents=batch,
            config={"task_type": task_type},
        )

        all_vectors.extend([e.values for e in response.embeddings])

    return all_vectors