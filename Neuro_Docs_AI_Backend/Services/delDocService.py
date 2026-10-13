
from Configuration.creating_index import getIndex
from Utils.firestoreHelpers import getDoc, deleteDoc, deleteDocsByFilter
from Utils.supabaseHelpers import deleteFile


async def deleteDocument(docId: str, userId: str) -> dict:
    # ── 1. Fetch + verify ownership ──
    doc = await getDoc("Chats", docId)
    if not doc:
        raise ValueError(f"Chat not found")
    if doc.get("uid") != userId:
        raise ValueError("You do not have access to this Chat")

    storagePath = doc.get("path")
    namespace = doc.get("namespace")

    if not storagePath:
        raise RuntimeError(f"Document {docId} has no storage path stored")
    if not namespace:
        raise RuntimeError(f"Document {docId} has no namespace stored")

    # ── 2. Delete Supabase file (via helper) ──
    try:
        await deleteFile(storagePath)
    except Exception as e:
        raise RuntimeError(f"Supabase delete failed: {e}")

    # ── 3. Delete Pinecone namespace ──
    try:
        index = await getIndex(3072)
        await index.delete(delete_all=True, namespace=namespace)
    except Exception as e:
        raise RuntimeError(f"Pinecone delete failed: {e}")

    # ── 4. Delete Firestore ChatHistory (via helper) ──
    try:
        historyCount = await deleteDocsByFilter(
            "ChatHistory", "docId", "==", docId
        )
    except Exception as e:
        raise RuntimeError(f"ChatHistory delete failed: {e}")

    # ── 5. Delete the Chat document (via helper) ──
    try:
        await deleteDoc("Chats", docId)
    except Exception as e:
        raise RuntimeError(f"Chat document delete failed: {e}")
    print("16th") 
    return {
        "supabaseFile": storagePath,
        "pineconeNamespace": namespace,
        "chatHistoryTurns": historyCount,
        "chatDocument": docId,
    }