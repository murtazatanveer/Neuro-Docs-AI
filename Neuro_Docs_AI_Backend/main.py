from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from Configuration.firebase_client import get_firebase_app
from Configuration.firestore_client import get_db
from Configuration.creating_index import getIndex
from Configuration.supabase_client import getSupabase
from Configuration.config import settings

from Routes.smartQaRoutes import router as smartQaRouter

# LIFESPAN
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Starting Neuro Docs AI Backend")
    print("=" * 30)
    print(f"   Env:        {settings.app_env}")
    print(f"   Project:    {settings.firebase_project_id}")
    print(f"   Index:      {settings.index_name}")
    print(f"   Region:     {settings.cloud}/{settings.region}")
    print(f"   Bucket:     {settings.supabase_bucket}")

    # 1. Firebase Admin
    print("\n🔥 Initializing Firebase Admin...")
    try:
        app_firebase = get_firebase_app()
        print(f"   ✅ Firebase Admin ready (project: {app_firebase.project_id})")
    except Exception as e:
        print(f"   ❌ Firebase init failed: {type(e).__name__}: {e}")
        raise

    # 2. Firestore
    print("\n📦 Connecting to Firestore...")
    try:
        db = get_db()
        print(f"   ✅ Firestore ready (project: {db.project}, "
              f"database: {settings.firestore_database})")
    except Exception as e:
        print(f"   ❌ Firestore init failed: {type(e).__name__}: {e}")
        raise

    # 3. Pinecone
    print("\n🌲 Preparing Pinecone index...")
    try:
        index = await getIndex(3072)
        stats = await index.describe_index_stats()
        print(f"   ✅ Pinecone ready (index: {settings.index_name})")
        print(f"      Vectors: {stats.get('total_vector_count', 0)}")
    except Exception as e:
        print(f"   ❌ Pinecone init failed: {type(e).__name__}: {e}")
        raise

    # 4. Supabase Storage
    print("\n🗄️  Initializing Supabase Storage...")
    try:
        supabase = await getSupabase()
        print(f"   ✅ Supabase ready (bucket: {settings.supabase_bucket})")
    except Exception as e:
        print(f"   ❌ Supabase init failed: {type(e).__name__}: {e}")
        raise

    print("\n" + "=" * 60)
    print("✅ All services initialized — ready to serve requests")
    print("=" * 60 + "\n")

    yield

    # ──── SHUTDOWN ────
    print("\n" + "=" * 60)
    print("👋 Shutting down Neuro Docs AI Backend")
    print("=" * 60)


# APP
app = FastAPI(
    title="Neuro Docs AI",
    description="Neuro Docs AI Backend",
    version="1.0.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "Content-Length"],
)


@app.get("/", tags=["Neuro Docs AI Backend"])
def root():
    return {
        "success": True,
        "message": "Welcome to Neuro Docs AI Backend",
    }


app.include_router(smartQaRouter)