from Utils.firestoreHelpers import getOwnedChat
from Utils.supabaseHelpers import downloadFile

async def downloadDocument(docId: str, userId: str) -> dict:
    
    # ── 1. Fetch + verify ownership ──
    doc = await getOwnedChat(docId, userId)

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