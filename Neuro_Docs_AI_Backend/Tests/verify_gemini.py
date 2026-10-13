"""
Test 1: Verify Gemini config loads from .env.
"""

from Configuration.config import settings


def main():
    print("=" * 60)
    print("GEMINI CONFIG CHECK")
    print("=" * 60)

    # ─── API key ───
    key = settings.gemini_api_key
    print(f"✅ gemini_api_key loaded")
    print(f"   length: {len(key)} chars")
    print(f"   prefix: {key[:10]}...")
    print(f"   suffix: ...{key[-4:]}")

    # ─── Models ───
    print(f"\n✅ embedding_model: {settings.embedding_model}")
    print(f"✅ llm_model:       {settings.llm_model}")

    # ─── Sanity checks ───
    assert key, "❌ gemini_api_key is empty"
    assert len(key) > 20, "❌ gemini_api_key looks too short"
    assert settings.embedding_model, "❌ embedding_model is empty"
    assert settings.llm_model, "❌ llm_model is empty"

    print("\n✅ Config looks correct")


if __name__ == "__main__":
    main()