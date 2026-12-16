"""
Test 1: Verify Gemini config loads from .env.
"""

from Configuration.config import settings


def main():
    print("=" * 60)
    print("GEMINI CONFIG CHECK")
    print("=" * 60)

    # ─── API keys ───
    rotation_keys = [
        settings.gemini_api_key_1,
        settings.gemini_api_key_2,
        settings.gemini_api_key_3,
        settings.gemini_api_key_4,
        settings.gemini_api_key_5,
    ]
    main_key = settings.gemini_main_api_key
    print(f"✅ {len(rotation_keys)} rotation Gemini API keys loaded")
    print(f"✅ gemini_main_api_key loaded (length: {len(main_key)} chars)")

    # ─── Models ───
    print(f"\n✅ embedding_model: {settings.embedding_model}")
    print(f"✅ llm_model:       {settings.llm_model}")

    # ─── Sanity checks ───
    for idx, key in enumerate(rotation_keys, start=1):
        assert key and len(key) > 20, f"❌ gemini_api_key_{idx} is empty or too short"
    assert main_key and len(main_key) > 20, "❌ gemini_main_api_key is empty or too short"
    assert settings.embedding_model, "❌ embedding_model is empty"
    assert settings.llm_model, "❌ llm_model is empty"

    print("\n✅ Config looks correct")


if __name__ == "__main__":
    main()