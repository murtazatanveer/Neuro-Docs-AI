from Utils.ingestHelper import ingestBytes


async def ingestDocument(fileBytes: bytes, fileName: str, userId: str) -> None:
    await ingestBytes(
        fileBytes=fileBytes,
        fileName=fileName,
        userId=userId,
        firestoreFields={"sourceType": "document"},
        tooShortMessage="This document is too short to analyze. Please upload a file with at least 500 words of text.",
    )
