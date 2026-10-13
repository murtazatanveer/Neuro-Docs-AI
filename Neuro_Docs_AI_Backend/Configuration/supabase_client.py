"""
Supabase Storage client — async singleton.

Usage:
    from Configuration.supabase_client import getSupabase
    supabase = await getSupabase()
    await supabase.storage.from_(settings.supabase_bucket).upload(...)
"""

from supabase import create_async_client, AsyncClient

from Configuration.config import settings


_supabase: AsyncClient | None = None


async def getSupabase() -> AsyncClient:
    """Return the singleton async Supabase client, initializing on first call."""
    global _supabase
    if _supabase is None:
        _supabase = await create_async_client(
            settings.supabase_url,
            settings.supabase_key,
        )
    return _supabase