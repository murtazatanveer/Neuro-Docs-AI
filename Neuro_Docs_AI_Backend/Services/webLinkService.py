import io

from Utils.webFetcher import webFetcher
from Utils.chunking import process_document
from Utils.ingestHelper import runIngestPipeline

from Configuration.config import settings

MAX_CHUNKS = settings.max_chunks_per_website

async def ingestWebLink(url: str, userId: str) -> dict:
    # ── 1. Fetch webpage → { title, text, ... } ──
    page = await webFetcher(url)
    title = page["title"]
    text = page["text"]

    # ── 2. Wrap text as .txt file object named after the title ──
    fileName = f"{title}.txt"
    fileBytes = text.encode("utf-8")

    # ── 3. Chunk ──
    parseResult = process_document(
        file_obj=io.BytesIO(fileBytes),
        filename=fileName,
    )
    chunks = parseResult["chunks"]
    totalWords = parseResult["total_words"]

    if not chunks:
        raise ValueError("This website doesn’t have enough content to process.")

    # ── 4. Cap at MAX_CHUNKS ──
    truncated = False
    if len(chunks) > MAX_CHUNKS:
        chunks = chunks[:MAX_CHUNKS]
        truncated = True

    # ── 5. Delegate to shared pipeline ──
    result = await runIngestPipeline(
        fileBytes=fileBytes,
        fileName=fileName,
        userId=userId,
        chunks=chunks,
        totalWords=totalWords,
        firestoreFields={
            "url": url,
            "sourceType": "website",
        },
    )

    # ── 6. Return ──
    return {
        "documentId": result["documentId"],
        "totalWords": result["totalWords"],
        "totalChunks": result["totalChunks"],
        "truncated": truncated,
    }