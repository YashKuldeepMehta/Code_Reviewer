from pydantic import BaseModel, Field

class RepositoryResponse(BaseModel):
    repository_id : str 
    job_id : str
    success : bool
    queue_name : str
    message : str
    