from Utils.youtubeFetcher import fetchYoutubeContent
from Utils.ingestHelper import ingestBytes


async def ingestYoutube(url: str, userId: str) -> None:
    # ── 1. Fetch YouTube transcript / description ──
    video = await fetchYoutubeContent(url)
    fileName = f"{video['safeTitle']}.txt"
    fileBytes = video["text"].encode("utf-8")

    # ── 2. Chunk, validate (>= 500 words), cap (270), embed & store ──
    await ingestBytes(
        fileBytes=fileBytes,
        fileName=fileName,
        userId=userId,
        firestoreFields={
            "url": url,
            "sourceType": "youtube",
            "lan": video["language"],
        },
        tooShortMessage="This YouTube video doesn’t have enough content to process (minimum 500 words).",
    )
