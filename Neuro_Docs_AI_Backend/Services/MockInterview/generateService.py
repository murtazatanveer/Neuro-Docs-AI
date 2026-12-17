import asyncio
import io
from pathlib import Path
import uuid

from google.cloud import firestore

from Configuration.config import settings
from Configuration.creating_index import getIndex
from Configuration.gemini_client import get_gemini_main_client
from Prompts.createMockInterviewPrompt import createMockInterviewPrompt
from Utils.chunking import process_document
from Utils.embedding import embedBatch
from Utils.firestoreHelpers import addDoc
from Utils.mockInterviewHelper import buildContext, parseJsonObject
from Utils.supabaseHelpers import setDoc, deleteFile


def _normaliseQuestions(payload: dict, count: int, difficulty: str) -> list[dict]:
    items = payload.get("questions")
    if not isinstance(items, list):
        raise RuntimeError("Gemini response is missing the 'questions' list")

    questions: list[dict] = []
    for item in items:
        if isinstance(item, str):
            text = item.strip()
            topic = ""
            itemDifficulty = difficulty
        elif isinstance(item, dict):
            text = str(item.get("question", "")).strip()
            topic = str(item.get("topic", "")).strip()
            itemDifficulty = str(item.get("difficulty", "")).strip().lower()
        else:
            continue

        if not text:
            continue

        if difficulty == "mixed":
            if itemDifficulty not in {"easy", "medium", "hard"}:
                itemDifficulty = "medium"
        else:
            itemDifficulty = difficulty

        questions.append({
            "question": text,
            "difficulty": itemDifficulty,
            "topic": topic,
        })

    if len(questions) < count:
        raise RuntimeError(
            f"Gemini returned {len(questions)} questions; expected {count}"
        )

    questions = questions[:count]

    # Guarantee that "mixed" really is mixed even if the model ignored the rule.
    if difficulty == "mixed" and len({q["difficulty"] for q in questions}) == 1:
        levels = ["easy", "medium", "hard"]
        for i, question in enumerate(questions):
            question["difficulty"] = levels[i % len(levels)]

    return questions


async def generateInterviewQuestions(
    fileBytes: bytes,
    fileName: str,
    userId: str,
    difficulty: str,
    numQuestions: int,
) -> dict:
    # ── 1. Parse & chunk uploaded document (offloaded to worker thread) ──
    parseResult = await asyncio.to_thread(
        process_document,
        io.BytesIO(fileBytes),
        fileName,
    )
    chunks = parseResult["chunks"]
    if not chunks:
        raise ValueError(
            "We couldn’t find readable text in this document. Please upload a different file."
        )

    if len(chunks) > settings.max_chunks_per_source:
        chunks = chunks[:settings.max_chunks_per_source]

    cleanName = Path(fileName).stem or fileName
    serialNo = str(uuid.uuid4())
    namespace = f"interview_{userId}_{serialNo}"

    # ── 2. Upload source document to Supabase Storage ──
    try:
        storagePath = await setDoc(userId, serialNo, fileBytes)
    except Exception as e:
        raise RuntimeError(f"Supabase upload failed: {e}") from e

    # ── 3. Embed chunks (5-key rotation) & upsert to dedicated Pinecone namespace ──
    try:
        vectors = await embedBatch(chunks, task_type="RETRIEVAL_DOCUMENT")
    except Exception as e:
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        raise RuntimeError(f"Embedding generation failed: {e}") from e

    index = None
    try:
        index = await getIndex(len(vectors[0]))
        records = [
            {
                "id": f"{namespace}::{i}",
                "values": vectors[i],
                "metadata": {
                    "text": chunks[i],
                    "source": cleanName,
                    "chunkIndex": i,
                    "wordCount": len(chunks[i].split()),
                },
            }
            for i in range(len(chunks))
        ]
        await index.upsert(vectors=records, namespace=namespace)
    except Exception as e:
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        raise RuntimeError(f"Pinecone upsert failed: {e}") from e

    # ── 4. Build prompt & generate questions ──
    context = buildContext(chunks)
    prompt = createMockInterviewPrompt(
        fileName=cleanName,
        difficulty=difficulty,
        count=numQuestions,
        context=context,
    )

    try:
        response = await get_gemini_main_client().aio.models.generate_content(
            model=settings.llm_model,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
        rawText = (response.text or "").strip()
        if not rawText:
            raise RuntimeError("Gemini returned an empty response")

        payload = parseJsonObject(rawText)
        questions = _normaliseQuestions(payload, numQuestions, difficulty)
    except Exception as e:
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        try:
            await index.delete(delete_all=True, namespace=namespace)
        except Exception:
            pass
        if isinstance(e, RuntimeError):
            raise
        raise RuntimeError(f"LLM generation failed: {e}") from e

    # ── 5. Persist session in Firestore 'MockInterviews' collection ──
    try:
        interviewId = await addDoc("MockInterviews", {
            "uid": userId,
            "fileName": cleanName,
            "path": storagePath,
            "namespace": namespace,
            "difficulty": difficulty,
            "totalQuestions": len(questions),
            "questions": questions,
            "evaluations": [],
            "overallScore": 0.0,
            "status": "in_progress",
            "createdAt": firestore.SERVER_TIMESTAMP,
            "updatedAt": firestore.SERVER_TIMESTAMP,
        })
    except Exception as e:
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        try:
            await index.delete(delete_all=True, namespace=namespace)
        except Exception:
            pass
        raise RuntimeError(f"Failed to save mock interview session: {e}") from e

    return {
        "interviewId": interviewId,
        "questions": questions,
    }
