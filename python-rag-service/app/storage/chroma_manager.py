from typing import List, Dict
from app.storage.collection_manager import CollectionManager


class ChromaManager:
 
    @staticmethod
    def upsert_chunks(embedded_chunks: List[Dict]) -> None:
        if not embedded_chunks:
            print("No chunks available for storage.")
            return

        collection = CollectionManager.get_collection()
        batch_size = CollectionManager.get_max_batch_size()

        total = len(embedded_chunks)
        indexed = 0

        for start in range(0, total, batch_size):
            batch = embedded_chunks[start:start + batch_size]

            ids = [chunk["id"] for chunk in batch]
            documents = [chunk["document"] for chunk in batch]
            embeddings = [chunk["embedding"] for chunk in batch]
            metadatas = [chunk["metadata"] for chunk in batch]

            collection.upsert(
                ids=ids,
                documents=documents,
                embeddings=embeddings,
                metadatas=metadatas,
            )
            indexed += len(ids)
            print(f"Indexed batch: {indexed}/{total} chunks upserted so far.")

        print(f"Successfully indexed {total} semantic chunks into ChromaDB.")
        print(f"Collection '{collection.name}' now contains {collection.count()} total chunks.")

    @staticmethod
    def delete_chunks_by_repoId(repository_id: str) -> None:
        collection = CollectionManager.get_collection()
        collection.delete(where={"repository_id": repository_id})

    @staticmethod
    def delete_chunks_by_repo_id_and_file_path(repository_id: str, file_path: str) -> None:
        collection = CollectionManager.get_collection()
        collection.delete(
            where={
                "repository_id": repository_id,
                "file_path": file_path,
            }
        )