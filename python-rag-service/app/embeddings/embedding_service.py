from app.config.settings import settings
from typing import List, Dict
from app.embeddings.embedding_model import EmbeddingModel

class EmbeddingService:
    BATCH_SIZE = settings.BATCH_SIZE

    @staticmethod
    def generate_embeddings(chunks : List[Dict]) -> List[Dict]:
        if not chunks:
            return []

        model = EmbeddingModel.get_model()
        embedded_chunks : List[Dict] = []

        for start in  range(0, len(chunks), EmbeddingService.BATCH_SIZE):

            batch = chunks[start: start + EmbeddingService.BATCH_SIZE]
            docs = [chunk["code"] for chunk in batch]
            vectors = model.encode(docs, batch_size = len(docs), convert_to_numpy=True,show_progress_bar=False,normalize_embeddings=True)

            for chunk, vector in zip(batch, vectors):
                embedded_chunks.append({
                    "id" : chunk["chunk_id"],
                    "document" : chunk["code"],
                    "embedding" : vector.tolist(),
                    "metadata" : {
                        "repository_id": chunk["repository_id"],
                        "file_path": chunk["file_path"],
                        "language": chunk["language"],
                        "chunk_type": chunk["chunk_type"],
                        "symbol_name": chunk["symbol_name"],
                        "qualified_name": chunk["qualified_name"],
                        "symbol_path": ".".join(chunk["symbol_path"]) if chunk["symbol_path"] else "",
                        "start_line": chunk["start_line"],
                        "end_line": chunk["end_line"],
                        "start_byte": chunk["start_byte"],
                        "end_byte": chunk["end_byte"],
                    }

                })

        return embedded_chunks

