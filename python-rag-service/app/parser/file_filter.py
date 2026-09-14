from pathlib import Path

SUPPORTED_EXTENSIONS = {
    ".py",
    ".java",
    ".c",
    ".cpp",
    ".cc",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
}

IGNORED_DIRECTORIES = {
    ".git", ".github", "node_modules", "dist", "build", "coverage", ".next",
    ".idea", ".vscode", "__pycache__", ".venv", "venv", "target", "bin", "obj"
}

IGNORED_FILES = {"package-lock.json", "yarn.lock", "pnpm-lock.yaml", ".DS_Store"}

def is_supported_file(file_path: str) -> bool:
    path = Path(file_path)
    if path.name in IGNORED_FILES:
        return False
    if any(part in IGNORED_DIRECTORIES for part in path.parts):
        return False
    return path.suffix.lower() in SUPPORTED_EXTENSIONS