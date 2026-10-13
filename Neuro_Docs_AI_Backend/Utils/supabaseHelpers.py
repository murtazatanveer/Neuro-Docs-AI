"""
Supabase Storage helpers — async.
"""

from Configuration.supabase_client import getSupabase
from Configuration.config import settings


async def setDoc(
    userId: str,
    serialNo: str,
    fileBytes: bytes,
    contentType: str = "application/octet-stream",
) -> str:
    """Upload a file to Supabase Storage. Returns storage path {userId}/{serialNo}."""
    supabase = await getSupabase()
    storagePath = f"{userId}/{serialNo}"

    await supabase.storage.from_(settings.supabase_bucket).upload(
        path=storagePath,
        file=fileBytes,
        file_options={
            "content-type": contentType,
            "upsert": "false",
        },
    )
    return storagePath


async def downloadFile(storagePath: str) -> bytes:
    supabase = await getSupabase()
    return await supabase.storage.from_(settings.supabase_bucket).download(storagePath)


async def deleteFile(storagePath: str) -> None:
    """Delete a file at an explicit storage path."""
    supabase = await getSupabase()
    await supabase.storage.from_(settings.supabase_bucket).remove([storagePath])