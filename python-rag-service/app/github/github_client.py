import httpx
from typing import List, Dict, Optional
import base64

class GithubClient:

    BASE_URL = "https://api.github.com"
    def __init__(self, accesstoken: str):
        self.client = httpx.Client(
            base_url=self.BASE_URL,
            headers={
                "Authorization": f"Bearer {accesstoken}",
                "Accept": "application/vnd.github+json",
            },
            timeout=30,
        )


    def get_repository_metadata(self, owner: str, reponame: str) -> Dict:
        response = self.client.get(f"/repos/{owner}/{reponame}")
        response.raise_for_status()
        data = response.json()

        return {
            "id": data["id"],
            "name": data["name"],
            "full_name": data["full_name"],
            "default_branch": data["default_branch"],
            "language": data["language"],
            "private": data["private"],
            "size": data["size"],
        }


    def get_default_branch_sha(self, owner: str, reponame: str, branch: str) -> str:
        response = self.client.get(f"/repos/{owner}/{reponame}/branches/{branch}")
        response.raise_for_status()
        data = response.json()
        return data["commit"]["sha"]


    def get_repository_tree(self, owner: str, reponame: str, branch: str) -> List[Dict]:
        response = self.client.get(
            f"/repos/{owner}/{reponame}/git/trees/{branch}",
            params={"recursive": "1"},
        )
        response.raise_for_status()
        data = response.json()["tree"]

        files = []
        for item in data:
            if item["type"] != "blob":
                continue
            files.append({
                "path": item["path"],
                "sha": item["sha"],
                "size": item["size"],
            })
        return files


    def download_file(self, owner: str, reponame: str, filepath: str, ref: Optional[str] = None) -> Dict:
        params = {"ref": ref} if ref else {}
        response = self.client.get(
            f"/repos/{owner}/{reponame}/contents/{filepath}",
            params=params,
        )
        response.raise_for_status()
        data = response.json()
        content = base64.b64decode(data["content"]).decode("utf-8", errors="ignore")

        return {
            "path": data["path"],
            "name": data["name"],
            "sha": data["sha"],
            "size": data["size"],
            "content": content,
        }


    def download_selected_files(self, owner: str, reponame: str, filepaths: List[Dict]) -> List[Dict]:
        downloaded_files = []
        for filepath in filepaths:
            downloaded_files.append(self.download_file(owner, reponame, filepath["path"]))
        return downloaded_files


    def get_pull_request_files(self, owner: str, reponame: str, pr_number: int) -> List[Dict]:
        files = []
        page = 1
        while True:
            response = self.client.get(
                f"/repos/{owner}/{reponame}/pulls/{pr_number}/files",
                params={"per_page": 100, "page": page},
            )
            response.raise_for_status()
            data = response.json()
            if not data:
                break

            for item in data:
                files.append({
                    "filename": item["filename"],
                    "status": item["status"],
                    "additions": item["additions"],
                    "deletions": item["deletions"],
                    "patch": item.get("patch", ""),
                })

            if len(data) < 100:
                break
            page += 1

        return files


    def get_file_content_at_ref(self, owner: str, reponame: str, filepath: str, ref: str) -> str:
        file_data = self.download_file(owner, reponame, filepath, ref=ref)
        return file_data["content"]


    def get_changed_files_between_commits(self, owner: str, reponame: str, base_sha: str, head_sha: str) -> List[Dict]:
    
        try:
            url = f"/repos/{owner}/{reponame}/compare/{base_sha}...{head_sha}"
            response = self.client.get(url)
        
            if response.status_code == 422:
                print(f"Commits {base_sha} and {head_sha} are not comparable (422).")
                print("Falling back to full re-index.")
                return None
        
            response.raise_for_status()
            data = response.json()
        
            files = data.get("files", [])
            return [
                {"filename": f["filename"], "status": f["status"]}
                for f in files
            ]
        
        except httpx.HTTPError as e:
            print(f"Failed to get changed files: {e}")
            return None