import httpx
from app.github.github_client import GithubClient
from app.parser.file_filter import is_supported_file
from app.parser.ast_parser import ASTParser
from app.parser.langauge_detetctor import detect_language
from app.parser.chunker import SemanticChunker
from app.embeddings.embedding_service import EmbeddingService
from app.storage.chroma_manager import ChromaManager
from app.config.settings import settings


def send_callback(callback_url: str, repository_id: str, result: dict | None, error_message: str | None):
    if not callback_url:
        print("No callback_url provided — skipping indexing callback.")
        return

    payload = {
        "repository_id": repository_id,
        "success": error_message is None,
        "files_processed": result.get("files_processed", 0) if result else 0,
        "total_files": result.get("total_files", 0) if result else 0,
        "chunks_indexed": result.get("chunks_indexed", 0) if result else 0,
        "failed_files": result.get("failed_files", []) if result else [],
        "error": error_message,
        "indexed_commit": result.get("indexed_commit") if result else None,
        "branch": result.get("branch") if result else None,
    }

    try:
        with httpx.Client(timeout=15) as client:
            client.post(
                callback_url,
                json=payload,
                headers={"x-internal-secret": settings.INTERNAL_SERVICE_SECRET},
            )
        print(f"Indexing callback sent to {callback_url} (success={payload['success']})")
    except Exception as e:
        print(f"Failed to send indexing callback: {e}")


def process_repository(req_data: dict):
    callback_url = req_data.get("callback_url")
    repository_id = req_data["repository_id"]
    
    incremental = req_data.get("incremental", False)
    from_commit = req_data.get("from_commit")
    to_commit = req_data.get("to_commit")
    default_branch = req_data["default_branch"]
    
    result = None
    error_message = None
    
    try:
        github_client = GithubClient(req_data["github_access_token"])
        owner = req_data["owner"]
        reponame = req_data["repository_name"]
        
        metadata = github_client.get_repository_metadata(owner, reponame)
        print(f"Metadata of the repository {reponame} is :")
        print(metadata)
        print("\n")
        
        if incremental and from_commit and to_commit:
            print(f"Starting incremental sync: {from_commit} -> {to_commit} on branch {default_branch}")
            
            changed_files = github_client.get_changed_files_between_commits(
                owner, reponame, from_commit, to_commit
            )
            
            if changed_files is None:
                print("Falling back to full index due to incomparable commits.")
                incremental = False
            else:
                print(f"Found {len(changed_files)} changed files in this range.")
                
                total_files = len(changed_files)
                total_chunks_indexed = 0
                failed_files = []
                files_processed = 0
                
                for idx, file_change in enumerate(changed_files, start=1):
                    file_path = file_change["filename"]
                    status = file_change["status"]
                    
                    print(f"[{idx}/{total_files}] Processing change: {file_path} ({status})")
                    
                    if status == "removed":
                        try:
                            ChromaManager.delete_chunks_by_repo_id_and_file_path(
                                repository_id, file_path
                            )
                            print(f"  Deleted chunks for removed file: {file_path}")
                            files_processed += 1
                        except Exception as e:
                            print(f"  Failed to delete chunks for {file_path}: {e}")
                            failed_files.append(file_path)
                        continue
                    
                    if status in ("added", "modified", "renamed"):
                        if not is_supported_file(file_path):
                            print(f"  Skipping unsupported file: {file_path}")
                            files_processed += 1
                            continue
                        
                        try:
                            file_data = github_client.download_file(
                                owner, reponame, file_path, ref=to_commit
                            )
                        except Exception as e:
                            print(f"  Failed to download {file_path}: {e}")
                            failed_files.append(file_path)
                            files_processed += 1
                            continue
                        
                        file_name = file_data["name"]
                        content = file_data["content"]
                        
                        try:
                            language = detect_language(file_path)
                            rootnode = ASTParser.parse(content, language)
                            
                            chunks = SemanticChunker.chunk(
                                root_node=rootnode,
                                source_code=content,
                                language=language,
                                repository_id=repository_id,
                                file_path=file_path,
                            )
                            print(f"  No of semantic chunks of {file_name} is {len(chunks)}")
                            
                            if not chunks:
                                print(f"  Skipping {file_name} — no chunks extracted.")
                                files_processed += 1
                                continue
                            
                            embedded_chunks = EmbeddingService.generate_embeddings(chunks)
                            print(f"  No of embeddings : {len(embedded_chunks)}")
                            
                            ChromaManager.upsert_chunks(embedded_chunks)
                            total_chunks_indexed += len(embedded_chunks)
                            files_processed += 1
                            
                        except Exception as e:
                            print(f"  Failed to process {file_name}: {e}")
                            failed_files.append(file_name)
                            files_processed += 1
                            continue
                
                print("\n--- Incremental sync complete ---")
                print(f"Files processed: {files_processed}/{total_files}")
                print(f"Total chunks indexed: {total_chunks_indexed}")
                if failed_files:
                    print(f"Failed files ({len(failed_files)}): {failed_files}")
                
                result = {
                    "repository_id": repository_id,
                    "files_processed": files_processed,
                    "total_files": total_files,
                    "chunks_indexed": total_chunks_indexed,
                    "failed_files": failed_files,
                    "indexed_commit": to_commit,
                    "branch": default_branch,
                }
        

        if not incremental or (incremental and changed_files is None):
            print("Starting full repository index.")
            
            repotree = github_client.get_repository_tree(owner, reponame, default_branch)
            
            supported_files = []
            for file in repotree:
                if is_supported_file(file["path"]):
                    supported_files.append(file)
            
            downloaded_files = github_client.download_selected_files(owner, reponame, supported_files)
            
            try:
                ChromaManager.delete_chunks_by_repoId(repository_id)
            except Exception as e:
                raise RuntimeError(f"Failed to clear existing chunks before reindexing: {e}")
            
            total_files = len(downloaded_files)
            total_chunks_indexed = 0
            failed_files = []
            
            for idx, file in enumerate(downloaded_files, start=1):
                file_name = file["name"]
                print(f"[{idx}/{total_files}] Processing file: {file_name}")
                
                try:
                    language = detect_language(file["path"])
                    rootnode = ASTParser.parse(file["content"], language)
                    
                    chunks = SemanticChunker.chunk(
                        root_node=rootnode,
                        source_code=file["content"],
                        language=language,
                        repository_id=repository_id,
                        file_path=file["path"],
                    )
                    print(f"No of semantic chunks of {file_name} is {len(chunks)}")
                    
                    if not chunks:
                        print(f"Skipping {file_name} — no chunks extracted.")
                        continue
                    
                    embedded_chunks = EmbeddingService.generate_embeddings(chunks)
                    print(f"No of embeddings : {len(embedded_chunks)}")
                    
                    ChromaManager.upsert_chunks(embedded_chunks)
                    total_chunks_indexed += len(embedded_chunks)
                    print("\n")
                    
                except Exception as e:
                    print(f"Failed to process {file_name}: {e}")
                    failed_files.append(file_name)
                    continue
            
            print("\n--- Repository indexing complete ---")
            print(f"Files processed: {total_files - len(failed_files)}/{total_files}")
            print(f"Total chunks indexed: {total_chunks_indexed}")
            if failed_files:
                print(f"Failed files ({len(failed_files)}): {failed_files}")
            
            try:
                latest_sha = github_client.get_default_branch_sha(owner, reponame, default_branch)
            except Exception:
                latest_sha = None
            
            result = {
                "repository_id": repository_id,
                "files_processed": total_files - len(failed_files),
                "total_files": total_files,
                "chunks_indexed": total_chunks_indexed,
                "failed_files": failed_files,
                "indexed_commit": latest_sha,
                "branch": default_branch,
            }
    
    except Exception as e:
        error_message = str(e)
        print(f"Repository indexing failed entirely: {error_message}")
    
    finally:
        send_callback(callback_url, repository_id, result, error_message)
    
    if error_message:
        raise RuntimeError(error_message)
    
    return result