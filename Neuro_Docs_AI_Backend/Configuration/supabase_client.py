"""
Supabase Storage client — async singleton.

Usage:
    from Configuration.supabase_client import getSupabase
    supabase = await getSupabase()
    await supabase.storage.from_(settings.supabase_bucket).upload(...)
"""

import asyncio
from supabase import create_async_client, AsyncClient

from Configuration.config import settings


_supabase: AsyncClient | None = None
_supabase_lock: asyncio.Lock | None = None


async def getSupabase() -> AsyncClient:
    """Return the singleton async Supabase client, initializing on first call."""
    global _supabase, _supabase_lock
    if _supabase is not None:
        return _supabase

    if _supabase_lock is None:
        _supabase_lock = asyncio.Lock()

    async with _supabase_lock:
        if _supabase is None:
            _supabase = await create_async_client(
                settings.supabase_url,
                settings.supabase_key,
            )
        return _supabase