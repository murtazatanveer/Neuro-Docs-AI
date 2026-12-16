from Configuration.config import settings
from dotenv import load_dotenv
from supabase import create_client

# Load .env
load_dotenv()

SUPABASE_URL = settings.supabase_url
SUPABASE_KEY = settings.supabase_key
SUPABASE_BUCKET = settings.supabase_bucket

print("--- CONFIG CHECK ---")
print("URL:", SUPABASE_URL)
print("KEY:", (SUPABASE_KEY[:12] + "...") if SUPABASE_KEY else "MISSING")
print("BUCKET:", SUPABASE_BUCKET)

if not all([SUPABASE_URL, SUPABASE_KEY, SUPABASE_BUCKET]):
    raise SystemExit("❌ Missing one or more environment variables in .env")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

test_path = "test-connection-check.txt"
test_content = b"Hello from FastAPI Supabase test!"

print("\n--- 1. UPLOAD TEST ---")
try:
    res = supabase.storage.from_(SUPABASE_BUCKET).upload(
        path=test_path,
        file=test_content,
        file_options={"content-type": "text/plain", "upsert": "true"}
    )
    print("✅ Upload succeeded:", res)
except Exception as e:
    print("❌ Upload failed:", e)
    raise SystemExit(1)

print("\n--- 2. PUBLIC URL TEST ---")
try:
    public_url = supabase.storage.from_(SUPABASE_BUCKET).get_public_url(test_path)
    print("✅ Public URL:", public_url)
except Exception as e:
    print("❌ Could not get public URL:", e)



print("\n🎉 All tests passed! Your Supabase config works.")