from pydantic import BaseModel, Field
from typing import Optional

class RepositoryRequest(BaseModel):
    repository_id: str = Field(..., description="Mongo Repository._id")
    owner: str = Field(..., description="GitHub repo owner/org")
    repository_name: str = Field(..., description="GitHub repo name")
    default_branch: str = Field(..., description="Default branch to index")
    github_access_token: str = Field(..., description="User's GitHub access token")
    callback_url: Optional[str] = Field(
        default=None,
        description="Node endpoint to notify when indexing completes or either fails.",
    )
    from_commit: Optional[str] = Field(
        default=None,
        description="Starting commit SHA for incremental sync (inclusive).",
    )
    to_commit: Optional[str] = Field(
        default=None,
        description="Ending commit SHA for incremental sync (inclusive).",
    )
    incremental: bool = Field(
        default=False,
        description="If True, perform incremental sync between from_commit and to_commit.",
    )