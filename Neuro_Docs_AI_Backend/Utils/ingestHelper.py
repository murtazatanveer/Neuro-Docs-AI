import asyncio
import io
from pathlib import Path
import uuid
from google.cloud import firestore

from Configuration.config import settings
from Configuration.creating_index import getIndex
from Utils.chunking import process_document
from Utils.embedding import embedBatch
from Utils.firestoreHelpers import addDoc
from Utils.namespaceUtils import buildNamespace
from Utils.supabaseHelpers import setDoc, deleteFile


# ═══════════════════════════════════════════════════════════════
# HELPERS
# ═══════════════════════════════════════════════════════════════
def _isAscii(s: str) -> bool:
    try:
        s.encode("ascii")
        return True
    except UnicodeEncodeError:
        return False


async def runIngestPipeline(
    *,
    fileBytes: bytes,
    fileName: str,
    userId: str,
    chunks: list[str],
    totalWords: int,
    firestoreFields: dict,
) -> dict:

    # ── 1. Embed ──
    vectors = await embedBatch(chunks, task_type="RETRIEVAL_DOCUMENT")

    # ── 2. Identifiers ──
    serialNo = str(uuid.uuid4())
    namespace = buildNamespace(userId, serialNo)

    # Choose an ASCII-safe prefix for Pinecone record IDs
    idPrefix = fileName if _isAscii(fileName) else namespace

    # ── 3. Supabase upload ──
    try:
        storagePath = await setDoc(userId, serialNo, fileBytes)
    except Exception as e:
        raise RuntimeError(f"Supabase upload failed: {e}")

    # ── 4. Pinecone upsert ──
    index = None
    try:
        index = await getIndex(len(vectors[0]))

        records = [
            {
                "id": f"{idPrefix}::{i}",
                "values": vectors[i],
                "metadata": {
                    "text": chunks[i],
                    "source": fileName,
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
        raise RuntimeError(f"Pinecone upsert failed: {e}")

    # ── 5. Firestore ──
    try:
        docId = await addDoc("Chats", {
            "uid": userId,
            "path": storagePath,
            "namespace": namespace,
            "fileName": Path(fileName).stem or fileName,
            "updatedAt": firestore.SERVER_TIMESTAMP,
            **firestoreFields,
        })
    except Exception as e:
        try:
            await deleteFile(storagePath)
        except Exception:
            pass
        try:
            if index is not None:
                await index.delete(delete_all=True, namespace=namespace)
        except Exception:
            pass
        raise RuntimeError(f"Firestore write failed: {e}")

    # ── 6. Return only what callers need ──
    return {
        "documentId": docId,
        "totalWords": totalWords,
        "totalChunks": len(chunks),
    }


async def ingestBytes(
    *,
    fileBytes: bytes,
    fileName: str,
    userId: str,
    firestoreFields: dict,
    tooShortMessage: str,
    minWords: int = 500,
) -> dict:
    """Shared ingestion orchestrator: chunk → validate → cap → embed/store."""
    parseResult = await asyncio.to_thread(
        process_document,
        io.BytesIO(fileBytes),
        fileName,
    )
    chunks = parseResult["chunks"]
    totalWords = parseResult["total_words"]

    if not chunks or totalWords < minWords:
        raise ValueError(tooShortMessage)

    if len(chunks) > settings.max_chunks_per_source:
        chunks = chunks[:settings.max_chunks_per_source]

    return await runIngestPipeline(
        fileBytes=fileBytes,
        fileName=fileName,
        userId=userId,
        chunks=chunks,
        totalWords=totalWords,
        firestoreFields=firestoreFields,
    )