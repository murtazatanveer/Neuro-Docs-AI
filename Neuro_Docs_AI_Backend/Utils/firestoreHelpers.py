
from typing import AsyncIterator, Optional

from google.cloud import firestore
from google.cloud.firestore_v1.base_query import FieldFilter

from Configuration.firestore_client import get_db


# ═══════════════════════════════════════════════════════════════
# CRUD
# ═══════════════════════════════════════════════════════════════
async def getDoc(collection: str, docId: str) -> dict | None:
    """Fetch a Firestore document. Returns dict or None if missing."""
    db = get_db()
    snap = await db.collection(collection).document(docId).get()
    return snap.to_dict() if snap.exists else None


async def getOwnedChat(docId: str, userId: str) -> dict:
    """Fetch a Chats document and verify ownership by userId."""
    doc = await getDoc("Chats", docId)
    if not doc:
        raise ValueError(f"Document not found: {docId}")
    if doc.get("uid") != userId:
        raise ValueError("You do not have access to this document")
    return doc


async def updateDoc(collection: str, docId: str, data: dict) -> None:
    """Update specific fields on a Firestore document."""
    db = get_db()
    await db.collection(collection).document(docId).update(data)


async def addDoc(collection: str, data: dict) -> str:
    """Add a document with auto-generated ID. Returns the new ID."""
    db = get_db()
    _, docRef = await db.collection(collection).add(data)
    return docRef.id


async def deleteDoc(collection: str, docId: str) -> None:
    """Delete a Firestore document by ID."""
    db = get_db()
    await db.collection(collection).document(docId).delete()


# ═══════════════════════════════════════════════════════════════
# QUERY
# ═══════════════════════════════════════════════════════════════
async def queryDocs(
    collection: str,
    field: Optional[str] = None,
    op: Optional[str] = None,
    value=None,
    orderBy: Optional[str] = None,
    direction: str = "DESC",
) -> AsyncIterator:
    """
    Query Firestore with optional filter and order.

    Yields:
        Document snapshots.
    """
    db = get_db()
    query = db.collection(collection)

    if field and op:
        query = query.where(filter=FieldFilter(field, op, value))

    if orderBy:
        dirConst = (
            firestore.Query.DESCENDING
            if direction.upper() == "DESC"
            else firestore.Query.ASCENDING
        )
        query = query.order_by(orderBy, direction=dirConst)

    async for doc in query.stream():
        yield doc


async def queryDocsPaginated(
    collection: str,
    field: Optional[str] = None,
    op: Optional[str] = None,
    value=None,
    orderBy: Optional[str] = None,
    direction: str = "DESC",
    limit: int = 5,
    cursor: Optional[str] = None,
) -> tuple[list, Optional[str], bool]:
    """
    Cursor-paginated Firestore query using start_after(cursor_snapshot).

    Fetches limit + 1 documents to determine `hasMore` without a separate count query.
    Validates that `cursor` exists and matches the equality filter when provided.
    """
    safeLimit = max(1, min(50, int(limit or 5)))
    db = get_db()
    query = db.collection(collection)

    if field and op:
        query = query.where(filter=FieldFilter(field, op, value))

    if orderBy:
        dirConst = (
            firestore.Query.DESCENDING
            if direction.upper() == "DESC"
            else firestore.Query.ASCENDING
        )
        query = query.order_by(orderBy, direction=dirConst)

    if cursor:
        cursorSnap = await db.collection(collection).document(cursor).get()
        if not cursorSnap.exists:
            raise ValueError("Invalid pagination cursor")
        if field and op == "==" and (cursorSnap.to_dict() or {}).get(field) != value:
            raise ValueError("Invalid pagination cursor")
        query = query.start_after(cursorSnap)

    query = query.limit(safeLimit + 1)
    docs = [doc async for doc in query.stream()]

    hasMore = len(docs) > safeLimit
    pageDocs = docs[:safeLimit]
    nextCursor = pageDocs[-1].id if hasMore and pageDocs else None

    return pageDocs, nextCursor, hasMore


async def deleteDocsByFilter(collection: str, field: str, op: str, value) -> int:
    """
    Delete all documents matching a simple filter.
    Returns the number of documents deleted.
    """
    db = get_db()
    refs = []
    async for doc in queryDocs(collection, field, op, value):
        refs.append(doc.reference)

    # Firestore batch limit: 500 ops per batch
    for i in range(0, len(refs), 500):
        batch = db.batch()
        for ref in refs[i:i + 500]:
            batch.delete(ref)
        await batch.commit()

    return len(refs)