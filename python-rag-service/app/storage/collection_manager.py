import threading
import chromadb
from app.config.settings import settings


class CollectionManager:
  
    client = None
    collection = None
    lock = threading.RLock()
    COLLECTION_NAME = "repository_chunks"


    @classmethod
    def get_client(cls):

        if cls.client is None:
            with cls.lock:
                if cls.client is None:
                    print(f"Initializing ChromaDB at: {settings.CHROMA_DB_PATH}")
                    cls.client = chromadb.PersistentClient(
                        path=settings.CHROMA_DB_PATH,
                        settings=chromadb.config.Settings(anonymized_telemetry=False),
                    )
                    print("ChromaDB initialized successfully.")
        return cls.client


    @classmethod
    def get_collection(cls):

        if cls.collection is None:
            with cls.lock:
                if cls.collection is None:
                    client = cls.get_client()
                    cls.collection = client.get_or_create_collection(
                        name=cls.COLLECTION_NAME,
                        embedding_function=None,
                        metadata={
                            "description": "Semantic code chunks indexed from GitHub repos."
                        }
                    )
                    print(f"Collection '{cls.COLLECTION_NAME}' is ready.")
        return cls.collection

    @classmethod
    def get_max_batch_size(cls) -> int:
        client = cls.get_client()
        try:
            return client.get_max_batch_size()
        except AttributeError:
            return 5000