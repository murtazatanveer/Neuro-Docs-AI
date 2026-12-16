from Utils.webFetcher import webFetcher
from Utils.ingestHelper import ingestBytes


async def ingestWebLink(url: str, userId: str) -> None:
    # ── 1. Fetch webpage → { title, text } ──
    page = await webFetcher(url)
    fileName = f"{page['title']}.txt"
    fileBytes = page["text"].encode("utf-8")

    # ── 2. Chunk, validate (>= 500 words), cap (270), embed & store ──
    await ingestBytes(
        fileBytes=fileBytes,
        fileName=fileName,
        userId=userId,
        firestoreFields={
            "url": url,
            "sourceType": "website",
        },
        tooShortMessage="This website doesn’t have enough content to process.",
    )
