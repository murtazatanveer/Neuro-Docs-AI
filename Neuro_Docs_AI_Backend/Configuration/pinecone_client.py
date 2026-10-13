from pinecone import AsyncPinecone

from Configuration.config import settings


pc = AsyncPinecone(api_key=settings.pinecone_api_key)