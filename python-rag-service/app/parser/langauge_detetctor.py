from pathlib import Path
LANGUAGE_MAP = {
    ".py": "python",

    ".js": "javascript",

    ".jsx": "javascript",

    ".ts": "typescript",

    ".tsx": "tsx",

    ".java": "java",

    ".go": "go",

    ".php": "php",

    ".rb": "ruby",

    ".rs": "rust",

    ".c": "c",

    ".cpp": "cpp",

    ".cc": "cpp",

    ".cs": "csharp",

    ".swift": "swift",

    ".kt": "kotlin",

    ".kts": "kotlin",

    ".sql": "sql",

    ".sh": "bash",

    ".bash": "bash",

    ".zsh": "bash",

    ".html": "html",

    ".css": "css",

    ".scss": "scss",

    ".json": "json",

    ".yaml": "yaml",

    ".yml": "yaml",

    ".xml": "xml",

    ".toml": "toml",

    ".md": "markdown",
}


def detect_language(file_path: str) -> str | None:
    extension = Path(file_path).suffix.lower()
    return LANGUAGE_MAP.get(extension)