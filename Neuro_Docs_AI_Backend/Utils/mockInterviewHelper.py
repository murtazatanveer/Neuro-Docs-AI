import asyncio
import json
import re

from Configuration.config import settings
from Configuration.creating_index import getIndex
from Utils.embedding import embedBatch
from Utils.firestoreHelpers import getDoc

MAX_CONTEXT_CHARS = 24000


async def getOwnedInterview(interviewId: str, userId: str) -> dict:
    """Fetch a MockInterviews document and verify ownership by userId."""
    interview = await getDoc("MockInterviews", interviewId)
    if not interview:
        raise ValueError("We couldn’t find this interview session.")
    if interview.get("uid") != userId:
        raise ValueError("You do not have access to this interview session.")
    return interview


async def retrieveChunks(
    namespace: str,
    queryTexts: list[str],
    topK: int,
) -> list[str]:
    """Embed each query and fetch unique matching chunks from Pinecone."""
    vectors = await embedBatch(queryTexts, task_type="RETRIEVAL_QUERY")
    index = await getIndex(settings.embedding_dimension)

    results = await asyncio.gather(
        *(
            index.query(
                vector=vector,
                top_k=topK,
                namespace=namespace,
                include_metadata=True,
            )
            for vector in vectors
        )
    )

    seen: set[str] = set()
    chunks: list[str] = []
    for result in results:
        for match in result.get("matches", []):
            text = (match.get("metadata") or {}).get("text", "").strip()
            if text and text not in seen:
                seen.add(text)
                chunks.append(text)

    return chunks


def buildContext(chunks: list[str], maxChars: int = MAX_CONTEXT_CHARS) -> str:
    parts: list[str] = []
    used = 0
    for chunk in chunks:
        remaining = maxChars - used
        if remaining <= 0:
            break
        if parts and remaining <= 200:
            break
        trimmed = chunk[:remaining]
        parts.append(trimmed)
        used += len(trimmed) + 7  # separator allowance
    return "\n\n---\n\n".join(parts)


def parseJsonObject(rawText: str) -> dict:
    text = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        rawText.strip(),
        flags=re.IGNORECASE,
    ).strip()

    try:
        payload = json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start == -1 or end <= start:
            raise RuntimeError("Gemini returned an invalid JSON payload")
        try:
            payload = json.loads(text[start : end + 1])
        except json.JSONDecodeError as e:
            raise RuntimeError(f"Gemini returned invalid JSON: {e}") from e

    if not isinstance(payload, dict):
        raise RuntimeError("Gemini returned JSON that is not an object")
    return payload
