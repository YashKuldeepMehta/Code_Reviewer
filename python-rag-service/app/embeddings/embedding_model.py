import threading
from sentence_transformers import SentenceTransformer
from app.config.settings import settings

class EmbeddingModel:
    MODEL_NAME = settings.EMBEDDING_MODEL
    model = None
    lock = threading.Lock()

    @classmethod
    def get_model(cls):
        if cls.model is None:
            with cls.lock:
                if cls.model is None:
                    print(f"Using embedding model - {cls.MODEL_NAME}")
                    cls.model = SentenceTransformer(cls.MODEL_NAME, trust_remote_code = True)
                    print("Embedding Model loaded successfully")

        return cls.model