import re
from typing import List, Dict, Tuple
from app.storage.collection_manager import CollectionManager
from app.embeddings.embedding_model import EmbeddingModel
from app.parser.ast_parser import ASTParser
from app.parser.chunker import SemanticChunker
from app.parser.langauge_detetctor import detect_language

_HUNK_HEADER_RE = re.compile(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@")

_SIGNATURE_NAME_RE = re.compile(r"\b([A-Za-z_][A-Za-z0-9_]*)\s*\(")
_CONTROL_FLOW_KEYWORDS = {"if", "for", "while", "switch", "catch", "return"}

_EXACT_MATCH_DISTANCE = -1.0


def _parse_changed_line_ranges(patch: str) -> List[Tuple[int, int]]:
 
    ranges = []
    if not patch:
        return ranges
    for line in patch.splitlines():
        match = _HUNK_HEADER_RE.match(line)
        if not match:
            continue
        new_start = int(match.group(1))
        new_count = int(match.group(2)) if match.group(2) is not None else 1
        if new_count == 0:
            ranges.append((new_start, new_start))
        else:
            ranges.append((new_start, new_start + new_count - 1))
    return ranges


def _chunk_overlaps_ranges(chunk: Dict, ranges: List[Tuple[int, int]]) -> bool:
    return any(chunk["start_line"] <= end and chunk["end_line"] >= start for start, end in ranges)


def _extract_removed_symbol_names(patch: str) -> List[str]:
    names = []
    if not patch:
        return names
    for line in patch.splitlines():
        if not line.startswith("-") or line.startswith("---"):
            continue
        removed_text = line[1:]
        for match in _SIGNATURE_NAME_RE.finditer(removed_text):
            name = match.group(1)
            if name not in _CONTROL_FLOW_KEYWORDS and len(name) > 2:
                names.append(name)
    seen = set()
    deduped = []
    for name in names:
        if name not in seen:
            seen.add(name)
            deduped.append(name)
    return deduped


class SemanticRetriever:

    @staticmethod
    def get_query_texts(query_code: str, file_path: str, repository_id: str, patch: str = "") -> List[str]:
        try:
            language = detect_language(file_path)
            root_node = ASTParser.parse(query_code, language)
            query_chunks = SemanticChunker.chunk(
                root_node=root_node,
                source_code=query_code,
                language=language,
                repository_id=repository_id,
                file_path=file_path,
            )
            if not query_chunks:
                print(f"No chunks extracted for {file_path} — falling back to whole-file embedding.")
                return [query_code]

            changed_ranges = _parse_changed_line_ranges(patch)
            if changed_ranges:
                touched_chunks = [c for c in query_chunks if _chunk_overlaps_ranges(c, changed_ranges)]
                if touched_chunks:
                    return [c["code"] for c in touched_chunks]
                print(f"No chunks overlapped the diff for {file_path} — falling back to all chunks in file.")

            return [c["code"] for c in query_chunks]

        except Exception as e:
            print(f"AST parsing/chunking failed for {file_path} ({e}) — falling back to whole-file embedding.")
            return [query_code]


    @staticmethod
    def _find_exact_reference_matches(repository_id: str, file_path: str, symbol_names: List[str]) -> List[Dict]:
        if not symbol_names:
            return []

        collection = CollectionManager.get_collection()
        matches = []
        seen_ids = set()

        for name in symbol_names:
            results = collection.get(
                where={
                    "$and": [
                        {"repository_id": repository_id},
                        {"file_path": {"$ne": file_path}},
                    ]
                },
                where_document={"$contains": name},
            )
            for chunk_id, doc, meta in zip(results["ids"], results["documents"], results["metadatas"]):
                if chunk_id in seen_ids:
                    continue
                seen_ids.add(chunk_id)
                matches.append({
                    "chunk_id": chunk_id,
                    "code": doc,
                    "metadata": meta,
                    "distance": _EXACT_MATCH_DISTANCE,
                })

        return matches


    @staticmethod
    def retrieve(query_code: str, file_path: str, repository_id: str, patch: str = "", top_k: int = 5) -> List[Dict]:
        if not query_code or not query_code.strip():
            return []

        query_texts = SemanticRetriever.get_query_texts(query_code, file_path, repository_id, patch)

        model = EmbeddingModel.get_model()
        collection = CollectionManager.get_collection()

        query_embeddings = model.encode(
            query_texts,
            convert_to_numpy=True,
            normalize_embeddings=True,
        ).tolist()

        where = {
            "$and": [
                {"repository_id": repository_id},
                {"file_path": {"$ne": file_path}},
            ]
        }

        results = collection.query(
            query_embeddings=query_embeddings,
            n_results=top_k,
            where=where,
        )

        seen_ids = set()
        retrieved = []
        for chunk_ids, docs, metas, dists in zip(
            results["ids"], results["documents"], results["metadatas"], results["distances"]
        ):
            for chunk_id, doc, meta, dist in zip(chunk_ids, docs, metas, dists):
                if chunk_id in seen_ids:
                    continue
                seen_ids.add(chunk_id)
                retrieved.append({
                    "chunk_id": chunk_id,
                    "code": doc,
                    "metadata": meta,
                    "distance": dist,
                })

        removed_symbol_names = _extract_removed_symbol_names(patch)
        exact_matches = SemanticRetriever._find_exact_reference_matches(
            repository_id, file_path, removed_symbol_names
        )
        for match in exact_matches:
            if match["chunk_id"] in seen_ids:
                for r in retrieved:
                    if r["chunk_id"] == match["chunk_id"]:
                        r["distance"] = _EXACT_MATCH_DISTANCE
                continue
            seen_ids.add(match["chunk_id"])
            retrieved.append(match)

        retrieved.sort(key=lambda c: c["distance"])
        return retrieved[:top_k]