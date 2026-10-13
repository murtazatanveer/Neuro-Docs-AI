"""
Test 2: Verify async Pinecone client initializes and lists indexes.
"""

import asyncio

from pinecone import AsyncPinecone

from Configuration.config import settings


async def main():
    print("=" * 60)
    print("PINECONE CLIENT CHECK")
    print("=" * 60)

    # ─── Initialize client ───
    try:
        pc = AsyncPinecone(api_key=settings.pinecone_api_key)
        print("✅ AsyncPinecone client initialized")
    except Exception as e:
        print(f"❌ Client init failed: {type(e).__name__}: {e}")
        raise

    # ─── List indexes ───
    try:
        print("\n📋 Listing indexes...")
        index_list = await pc.list_indexes()
        names = [i.name for i in index_list]

        if not names:
            print("   ⚠️  No indexes found — you'll create one later")
        else:
            print(f"   Found {len(names)} index(es):")
            for i in index_list:
                print(f"   • {i.name}")
                # Some SDK versions expose dimension, metric, etc.
                for attr in ("dimension", "metric", "host", "status"):
                    val = getattr(i, attr, None)
                    if val is not None:
                        print(f"       {attr}: {val}")

    except Exception as e:
        print(f"❌ Failed to list indexes: {type(e).__name__}: {e}")
        raise

    # ─── Check if our target index exists ───
    print(f"\n🔎 Looking for target index: {settings.index_name!r}")
    if settings.index_name in names:
        print(f"   ✅ Found '{settings.index_name}'")
    else:
        print(f"   ℹ️  Not created yet — will be auto-created on first ingest")

    print("\n✅ Pinecone async client works")


if __name__ == "__main__":
    asyncio.run(main())