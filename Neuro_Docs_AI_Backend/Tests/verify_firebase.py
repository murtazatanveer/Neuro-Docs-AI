"""
Test 1: Verify Firebase config loads from .env.
"""

from Configuration.config import settings, _resolve_creds_path


def main():
    print("=" * 60)
    print("FIREBASE CONFIG CHECK")
    print("=" * 60)

    # ─── Project ID ───
    print(f"✅ firebase_project_id:      {settings.firebase_project_id}")

    # ─── Credentials path ───
    print(f"✅ firebase_credentials_path: {settings.firebase_credentials_path}")

    resolved = _resolve_creds_path(settings.firebase_credentials_path)
    print(f"   resolved path:            {resolved}")
    print(f"   file exists:              {resolved.exists()}")

    # ─── Sanity checks ───
    assert settings.firebase_project_id, "❌ firebase_project_id is empty"
    assert settings.firebase_credentials_path, "❌ firebase_credentials_path is empty"
    assert resolved.exists(), f"❌ Credentials file not found: {resolved}"

    # ─── File size check (should be a few KB) ───
    size = resolved.stat().st_size
    print(f"   file size:                {size:,} bytes")
    assert size > 500, "❌ Credentials file looks too small (invalid JSON?)"

    print("\n✅ Firebase config looks correct")


if __name__ == "__main__":
    main()