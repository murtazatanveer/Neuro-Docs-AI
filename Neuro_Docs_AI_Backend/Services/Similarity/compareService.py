import asyncio
import heapq
import io
import logging
import math
from pathlib import Path

from google.cloud import firestore

try:
    import numpy as np
except ImportError:
    np = None

from Configuration.config import settings
from Configuration.gemini_client import get_gemini_main_client
from Prompts.createSimilarityExplanationPrompt import createSimilarityExplanationPrompt
from Utils.chunking import process_document
from Utils.embedding import embedBatch
from Utils.firestoreHelpers import addDoc

logger = logging.getLogger(__name__)

# ── Tunables (loaded from .env via settings) ──
MAX_TOTAL_CHUNKS = settings.similarity_max_total_chunks

# gemini-embedding-001 gives unrelated passages a baseline cosine of ~0.60-0.72,
# while paraphrased or reused passages usually score 0.90+.
MIN_SECTION_SIMILARITY = settings.similarity_min_section_score
SIMILARITY_FLOOR = settings.similarity_floor
SIMILARITY_CEILING = settings.similarity_ceiling

MAX_MATCHED_SECTIONS = 12
MAX_MATCHES_PER_PAIR = 20
MAX_PROMPT_MATCHES = 8
MAX_PROMPT_TEXT_CHARS = 650

try:
    from math import sumprod as _dot
except ImportError:
    def _dot(a, b):
        return sum(x * y for x, y in zip(a, b))


# ═══════════════════════════════════════════════════════════════
# SIMILARITY MATH
# ═══════════════════════════════════════════════════════════════
def _trimText(text: str, limit: int = MAX_PROMPT_TEXT_CHARS) -> str:
    text = " ".join(text.split())
    if len(text) <= limit:
        return text
    return text[:limit].rstrip() + "…"


def _buildMatch(
    source: dict,
    target: dict,
    sourceSection: dict,
    targetSection: dict,
    score: float,
) -> dict:
    return {
        "sourceDocName": source["fileName"],
        "targetDocName": target["fileName"],
        "sourceText": sourceSection["text"],
        "targetText": targetSection["text"],
        "similarityPercentage": round(score * 100, 1),
        "_score": score,
    }


def _similarityCredit(cosine: float) -> float:
    """Map a raw cosine score onto a 0-1 evidence scale."""
    if cosine < MIN_SECTION_SIMILARITY:
        return 0.0
    credit = (cosine - SIMILARITY_FLOOR) / (SIMILARITY_CEILING - SIMILARITY_FLOOR)
    return max(0.0, min(1.0, credit))


def _comparePairNumpy(source: dict, target: dict) -> tuple[float, list[dict]]:
    """Vectorised cosine similarity — fast matrix multiplication."""
    sourceSections = source["sections"]
    targetSections = target["sections"]

    sourceMatrix = np.asarray(
        [section["unitVector"] for section in sourceSections],
        dtype=np.float32,
    )
    targetMatrix = np.asarray(
        [section["unitVector"] for section in targetSections],
        dtype=np.float32,
    )

    similarities = sourceMatrix @ targetMatrix.T
    np.clip(similarities, -1.0, 1.0, out=similarities)

    credits = np.where(
        similarities >= MIN_SECTION_SIMILARITY,
        (similarities - SIMILARITY_FLOOR) / (SIMILARITY_CEILING - SIMILARITY_FLOOR),
        0.0,
    )
    np.clip(credits, 0.0, 1.0, out=credits)

    bestSource = credits.max(axis=1)
    bestTarget = credits.max(axis=0)

    pairScore = float(
        (bestSource.sum() + bestTarget.sum())
        / (len(bestSource) + len(bestTarget))
    )
    pairScore = max(0.0, min(1.0, pairScore))

    flat = similarities.ravel()
    take = min(MAX_MATCHES_PER_PAIR * 4, flat.size)
    topIndices = np.argpartition(flat, -take)[-take:]
    topIndices = topIndices[np.argsort(flat[topIndices])[::-1]]

    matches: list[dict] = []
    for flatIndex in topIndices:
        score = float(flat[flatIndex])
        if score < MIN_SECTION_SIMILARITY:
            continue

        i, j = np.unravel_index(flatIndex, similarities.shape)
        matches.append(
            _buildMatch(
                source,
                target,
                sourceSections[int(i)],
                targetSections[int(j)],
                score,
            )
        )
        if len(matches) >= MAX_MATCHES_PER_PAIR:
            break

    return pairScore, matches


def _comparePairPython(source: dict, target: dict) -> tuple[float, list[dict]]:
    """Pure-Python fallback used only when NumPy is unavailable."""
    sourceSections = source["sections"]
    targetSections = target["sections"]
    sourceVectors = [section["unitVector"] for section in sourceSections]
    targetVectors = [section["unitVector"] for section in targetSections]

    bestSource = [0.0] * len(sourceVectors)
    bestTarget = [0.0] * len(targetVectors)
    topPairs: list[tuple[float, int, int]] = []

    for i, sourceVector in enumerate(sourceVectors):
        rowBest = 0.0
        for j, targetVector in enumerate(targetVectors):
            score = _dot(sourceVector, targetVector)
            if score > 1.0:
                score = 1.0
            elif score < -1.0:
                score = -1.0

            credit = _similarityCredit(score)
            if credit > rowBest:
                rowBest = credit
            if credit > bestTarget[j]:
                bestTarget[j] = credit

            if score >= MIN_SECTION_SIMILARITY:
                item = (score, i, j)
                if len(topPairs) < MAX_MATCHES_PER_PAIR:
                    heapq.heappush(topPairs, item)
                elif score > topPairs[0][0]:
                    heapq.heapreplace(topPairs, item)

        bestSource[i] = rowBest

    pairScore = (sum(bestSource) + sum(bestTarget)) / (
        len(bestSource) + len(bestTarget)
    )
    pairScore = max(0.0, min(1.0, pairScore))

    matches: list[dict] = []
    for score, i, j in sorted(topPairs, key=lambda item: item[0], reverse=True):
        matches.append(
            _buildMatch(
                source,
                target,
                sourceSections[i],
                targetSections[j],
                score,
            )
        )

    return pairScore, matches


def _compareAllPairs(documents: list[dict]) -> tuple[float, list[dict]]:
    """Compare every document pair and return (overallScore, rankedMatches)."""
    pairScores: list[float] = []
    allMatches: list[dict] = []

    compareFn = _comparePairNumpy if np is not None else _comparePairPython

    for i in range(len(documents)):
        for j in range(i + 1, len(documents)):
            pairScore, pairMatches = compareFn(documents[i], documents[j])
            pairScores.append(pairScore)
            allMatches.extend(pairMatches)

    overallScore = (
        round((sum(pairScores) / len(pairScores)) * 100, 1)
        if pairScores
        else 0.0
    )

    allMatches.sort(key=lambda match: match["_score"], reverse=True)
    rankedMatches = allMatches[:MAX_MATCHED_SECTIONS]

    for match in rankedMatches:
        match.pop("_score", None)

    return overallScore, rankedMatches


# ═══════════════════════════════════════════════════════════════
# GEMINI EXPLANATION
# ═══════════════════════════════════════════════════════════════
def _fallbackExplanation(overallScore: float, matches: list[dict]) -> str:
    if not matches:
        return (
            "These documents do not appear to share any strongly matching sections. "
            "Their content and structure seem largely independent based on the "
            "section-level comparison."
        )

    if overallScore >= 70:
        return (
            "These documents appear to share substantial content, with several "
            "sections conveying very similar ideas. Review the highlighted pairs "
            "to confirm whether the overlap is intentional or reused material."
        )

    if overallScore >= 45:
        return (
            "These documents show partial overlap: some sections communicate "
            "related ideas, while other parts remain distinct. The highlighted "
            "pairs show where the strongest shared content appears."
        )

    return (
        "These documents are mostly different, with only limited section-level "
        "overlap. The highlighted pairs are the closest matches, but they may "
        "reflect shared terminology or structure rather than the same core ideas."
    )


async def _generateExplanation(
    documents: list[dict],
    overallScore: float,
    matches: list[dict],
) -> str:
    promptMatches = [
        {
            **match,
            "sourceText": _trimText(match["sourceText"]),
            "targetText": _trimText(match["targetText"]),
        }
        for match in matches[:MAX_PROMPT_MATCHES]
    ]

    prompt = createSimilarityExplanationPrompt(
        documents=documents,
        overallScore=overallScore,
        matchedSections=promptMatches,
    )

    try:
        response = await get_gemini_main_client().aio.models.generate_content(
            model=settings.llm_model,
            contents=prompt,
        )
        explanation = (response.text or "").strip()
        if not explanation:
            raise RuntimeError("Gemini returned an empty explanation")
        return explanation
    except Exception:
        logger.exception("Similarity explanation generation failed; using fallback")
        return _fallbackExplanation(overallScore, matches)


# ═══════════════════════════════════════════════════════════════
# PUBLIC — POST /similarity/compare
# ═══════════════════════════════════════════════════════════════
async def compareUploadedDocuments(files: list[dict], userId: str) -> dict:
    """
    Parse, chunk (dynamic budget across 5 Gemini keys), embed, compare,
    generate explanation, and persist the similarity report in Firestore.
    """
    if len(files) < settings.similarity_min_files or len(files) > settings.similarity_max_files:
        raise ValueError(
            f"Please upload between {settings.similarity_min_files} and {settings.similarity_max_files} documents to compare."
        )

    perDocCap = MAX_TOTAL_CHUNKS // len(files)

    # ── 1. Parse & chunk all uploaded files in parallel worker threads ──
    parseResults = await asyncio.gather(
        *(
            asyncio.to_thread(
                process_document,
                io.BytesIO(item["fileBytes"]),
                item["fileName"],
            )
            for item in files
        )
    )

    documents: list[dict] = []
    allChunkTexts: list[str] = []
    chunkCounts: list[int] = []
    nameCounts: dict[str, int] = {}

    for item, parsed in zip(files, parseResults):
        chunks = parsed["chunks"]
        if not chunks:
            raise ValueError(
                f"We couldn’t find readable text in '{item['fileName']}'. Please upload a different file."
            )

        if len(chunks) > perDocCap:
            chunks = chunks[:perDocCap]

        baseName = Path(item["fileName"]).stem or item["fileName"]
        nameCounts[baseName] = nameCounts.get(baseName, 0) + 1
        cleanName = baseName if nameCounts[baseName] == 1 else f"{baseName} ({nameCounts[baseName]})"

        documents.append({
            "fileName": cleanName,
            "sections": [
                {"chunkIndex": idx, "text": text}
                for idx, text in enumerate(chunks)
            ],
        })
        allChunkTexts.extend(chunks)
        chunkCounts.append(len(chunks))

    # ── 2. Embed all chunks in one parallel pass across the 5 Gemini keys ──
    try:
        allVectors = await embedBatch(allChunkTexts, task_type="RETRIEVAL_DOCUMENT")
    except Exception as e:
        raise RuntimeError(f"Embedding generation failed: {e}") from e

    if len(allVectors) != len(allChunkTexts):
        raise RuntimeError("Embedding service returned an unexpected vector count")

    # ── 3. Attach unit-normalized vectors back to each document's sections ──
    offset = 0
    for doc, count in zip(documents, chunkCounts):
        docVectors = allVectors[offset:offset + count]
        offset += count
        for section, vector in zip(doc["sections"], docVectors):
            norm = math.sqrt(_dot(vector, vector))
            if not math.isfinite(norm) or norm <= 0:
                raise RuntimeError("Embedding service returned an invalid zero vector")
            section["unitVector"] = [value / norm for value in vector]

    # ── 4. Compare every document pair (offloaded to worker thread) ──
    overallScore, rankedMatches = await asyncio.to_thread(_compareAllPairs, documents)

    # ── 5. Plain-language explanation from Gemini ──
    explanation = await _generateExplanation(
        documents=documents,
        overallScore=overallScore,
        matches=rankedMatches,
    )

    # ── 6. Save user-specific report to Firestore 'Similarity' collection ──
    docNames = [doc["fileName"] for doc in documents]
    try:
        await addDoc("Similarity", {
            "uid": userId,
            "docNames": docNames,
            "overallScore": overallScore,
            "matchedSections": rankedMatches,
            "explanation": explanation,
            "createdAt": firestore.SERVER_TIMESTAMP,
        })
    except Exception as e:
        raise RuntimeError(f"Failed to save similarity report: {e}") from e

    return {
        "docNames": docNames,
        "overallScore": overallScore,
        "matchedSections": rankedMatches,
        "explanation": explanation,
    }
