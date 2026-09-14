from pydantic import BaseModel
from typing import Optional

class AnalysisRequest(BaseModel):
    user_id: str
    repository_id: str         
    pull_request_id: str       
    owner: str                 
    repo_name: str               
    github_access_token: str   
    pr_number: int              
    head_sha: str             
    top_k: Optional[int] = 5