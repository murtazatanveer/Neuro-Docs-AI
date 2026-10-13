# verify_firestore.py  (TEMPORARY — delete after it passes)
"""
Async Firestore connectivity test.
"""

import asyncio

from Configuration.config import settings, CONFIG_DIR
from Configuration.firestore_client import get_db


async def main():
    print("→ Connecting...")
    print(f"   project  : {settings.firebase_project_id}")
    print(f"   database : {settings.firestore_database}")
    print(f"   creds    : {CONFIG_DIR / 'firebase-service-account.json'}")
    print()

    db = get_db()
    print(f"   client.project = {db.project}")

    try:
        # Simple connectivity test — list 1 doc from a test collection
        # (async iteration)
        async for _ in db.collection("connectivity_test").limit(1).stream():
            break

        print("✅ Firestore connection OK")

    except Exception as e:
        print(f"❌ {type(e).__name__}: {e}")
        raise


if __name__ == "__main__":
    asyncio.run(main())