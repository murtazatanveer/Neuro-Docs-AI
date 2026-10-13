from Utils.firestoreHelpers import getDoc
from Utils.supabaseHelpers import downloadFile

async def downloadDocument(docId: str, userId: str) -> dict:
    
    # ── 1. Fetch + verify ownership ──
    doc = await getDoc("Chats", docId)
    if not doc:
        raise ValueError(f"Source not found")
    if doc.get("uid") != userId:
        raise ValueError("You do not have access to this document")

    # ── 2. Extract path + fileName ──
    storagePath = doc.get("path")
    fileName = doc.get("fileName") or "document"

    if not storagePath:
        raise RuntimeError(f"Document {docId} has no storage path stored")

    # ── 3. Download from Supabase ──
    try:
        fileBytes = await downloadFile(storagePath)
    except Exception as e:
        raise RuntimeError(f"Failed to download file: {e}")

    return {
        "fileName": fileName,
        "fileBytes": fileBytes,
        "fileSize": len(fileBytes),
    }