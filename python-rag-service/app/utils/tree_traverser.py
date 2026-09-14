class TreePrinter:
    @staticmethod
    def print_tree(node, source_code: str, indent: str = "", is_last: bool = True):

        connector = "└── " if is_last else "├── "

        node_text = source_code[
            node.start_byte:node.end_byte
        ].strip()

        if len(node_text) > 60:
            node_text = node_text[:60] + "..."

        print(
            f"{indent}{connector}"
            f"{node.type} "
            f"[{node.start_point.row + 1}:{node.end_point.row + 1}] "
            f"'{node_text}'"
        )

        new_indent = indent + ("    " if is_last else "│   ")

        children = node.children

        for index, child in enumerate(children):

            TreePrinter.print_tree(
                child,
                source_code,
                new_indent,
                index == len(children) - 1,
            )