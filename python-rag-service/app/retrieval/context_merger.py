from typing import List, Dict

MAX_CONTEXT_CHARS = 12000

class ContextMerger:

    @staticmethod
    def merge(retrieved_chunks: List[Dict]) -> str:
        if not retrieved_chunks:
            return "No related code context was found in this repository."

        sorted_chunks = sorted(retrieved_chunks, key=lambda c: c["distance"])

        seen_ids = set()
        sections = []
        total_chars = 0

        for chunk in sorted_chunks:
            chunk_id = chunk["chunk_id"]
            if chunk_id in seen_ids:
                continue
            seen_ids.add(chunk_id)

            meta = chunk["metadata"]
            header = (
                f"--- {meta.get('qualified_name', 'unknown')} "
                f"({meta.get('file_path', 'unknown')}:"
                f"{meta.get('start_line', '?')}-{meta.get('end_line', '?')}) ---"
            )
            section = f"{header}\n{chunk['code']}"

            if total_chars + len(section) > MAX_CONTEXT_CHARS:
                break

            sections.append(section)
            total_chars += len(section)

        return "\n\n".join(sections)


    @staticmethod
    def referenced_chunk_ids(retrieved_chunks: List[Dict]) -> List[str]:
        return list({chunk["chunk_id"] for chunk in retrieved_chunks})