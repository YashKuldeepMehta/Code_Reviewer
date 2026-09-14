import hashlib
from typing import List, Dict, Optional

CONTAINER_TYPE_MAP = {
    "class_definition": "class",               # Python
    "class_declaration": "class",              # Java, JavaScript, TypeScript
    "class_specifier": "class",                # C++
    "abstract_class_declaration": "class",     # TypeScript abstract class
                                                

    "function_definition": "function",         # Python, C, C++
    "function_declaration": "function",        # JavaScript, TypeScript

    "method_definition": "method",             # JavaScript, TypeScript
    "method_declaration": "method",            # Java
    "constructor_declaration": "method",       # Java

    "interface_declaration": "interface",      # Java, TypeScript
    "enum_declaration": "enum",                # Java, TypeScript+

    "struct_specifier": "struct",              # C, C++

    "namespace_definition": "namespace",       # C++
}

ARROW_ASSIGNMENT_TYPES = {"field_definition": "method","public_field_definition": "method","variable_declarator": "function",}
ARROW_VALUE_TYPES = {"arrow_function", "function", "function_expression"}

CONTAINER_CHUNK_TYPES = {"class", "interface", "enum", "struct", "namespace"}

CALLABLE_CHUNK_TYPES = {"function", "method"}

NAME_FIELD_CANDIDATES = ("name", "property")

DECLARATOR_NAME_TYPES = {"identifier", "field_identifier"}


def classify_node(node) -> Optional[str]:

    if node.type in ("ERROR", "MISSING"):
        return None

    if node.type in CONTAINER_TYPE_MAP:
        return CONTAINER_TYPE_MAP[node.type]

    if node.type in ARROW_ASSIGNMENT_TYPES:
        value_node = node.child_by_field_name("value")
        if value_node is not None and value_node.type in ARROW_VALUE_TYPES:
            return ARROW_ASSIGNMENT_TYPES[node.type]

    return None


def find_name(node, source: bytes) -> Optional[str]:
   
    for field in NAME_FIELD_CANDIDATES:
        name_node = node.child_by_field_name(field)
        if name_node is not None:
            text = source[name_node.start_byte:name_node.end_byte].decode("utf-8", errors="ignore")
            if text:
                return text

    declarator_node = node.child_by_field_name("declarator")
    hops = 0
    while declarator_node is not None and hops < 10:
        if declarator_node.type in DECLARATOR_NAME_TYPES:
            text = source[declarator_node.start_byte:declarator_node.end_byte].decode("utf-8", errors="ignore")
            if text:
                return text
        next_node = declarator_node.child_by_field_name("declarator")
        if next_node is None:
            break
        declarator_node = next_node
        hops += 1

    return None


def has_nested_chunk(node) -> bool:
    for child in node.children:
        if classify_node(child):
            return True
        if has_nested_chunk(child):
            return True
    return False


def build_chunk(node, source: bytes, context: dict, chunk_type: str, symbol_name: str, symbol_stack: list) -> Dict:
    code = source[node.start_byte:node.end_byte].decode("utf-8", errors="ignore")
    qualified_name = ".".join(symbol_stack + [symbol_name]) if symbol_stack else symbol_name
    chunk_id = hashlib.sha256(
        f"{context['repository_id']}:{context['file_path']}:{qualified_name}:{node.start_byte}".encode()
    ).hexdigest()[:16]
    return {
        "chunk_id": chunk_id,
        "repository_id": context["repository_id"],
        "file_path": context["file_path"],
        "language": context["language"],
        "chunk_type": chunk_type,
        "symbol_name": symbol_name,
        "qualified_name": qualified_name,
        "symbol_path": list(symbol_stack),
        "start_line": node.start_point[0] + 1,
        "end_line": node.end_point[0] + 1,
        "start_byte": node.start_byte,
        "end_byte": node.end_byte,
        "code": code,
    }


def traverse(node, source: bytes, context: dict, symbol_stack: list, chunks: list):
    if node.type in ("ERROR", "MISSING"):
        return

    chunk_type = classify_node(node)

    if chunk_type:
        symbol_name = find_name(node, source) or f"anonymous_{chunk_type}_{node.start_point[0] + 1}"

        if chunk_type in CONTAINER_CHUNK_TYPES and has_nested_chunk(node):
            for child in node.children:
                traverse(child, source, context, symbol_stack + [symbol_name], chunks)
            return

        chunks.append(build_chunk(node, source, context, chunk_type, symbol_name, symbol_stack))

        if chunk_type in CALLABLE_CHUNK_TYPES:
            for child in node.children:
                traverse(child, source, context, symbol_stack + [symbol_name], chunks)
        return

    for child in node.children:
        traverse(child, source, context, symbol_stack, chunks)


class SemanticChunker:

    @staticmethod
    def chunk(root_node, source_code: str, language: str, repository_id: str, file_path: str) -> List[Dict]:
        source_bytes = source_code.encode("utf-8")
        context = {"repository_id": repository_id, "file_path": file_path, "language": language}
        chunks: List[Dict] = []
        traverse(root_node, source_bytes, context, [], chunks)
        return chunks