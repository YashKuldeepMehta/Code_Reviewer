from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):

    HOST: str = "0.0.0.0"
    PORT: int = 8000

    REDIS_URL: str = "redis://127.0.0.1:6379/0"

    NODE_BACKEND_URL: str = "http://localhost:5000"

    OPENROUTER_API_KEY: str = ""

    LLM_MODEL: str = "meta-llama/llama-3.1-8b-instruct"

    LLM_FALLBACK_MODEL: str = "qwen/qwen3-coder:free"

    CHROMA_DB_PATH: str = "./app/storage/chroma_db"

    EMBEDDING_MODEL: str = "jinaai/jina-embeddings-v2-base-code"

    LOG_LEVEL: str = "INFO"

    BATCH_SIZE: int = 64

    INTERNAL_SERVICE_SECRET: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True
    )


settings = Settings()