from pydantic import BaseModel
from typing import List, Optional

class Issue(BaseModel):
    severity: str
    category: str
    title: str
    description: str
    suggestion: Optional[str] = None
    suggestedCode: Optional[str] = None
    startLine: Optional[int] = None
    endLine: Optional[int] = None


class FileReview(BaseModel):
    filename: str
    status: str = "modified"
    score: float = 0
    summary: Optional[str] = None
    strengths: List[str] = []
    suggestions: List[str] = []
    issues: List[Issue] = []
    referencedChunks: List[str] = []
    

class ReportResponse(BaseModel):
    userId: str
    repositoryId: str
    pullRequestId: str
    overallScore: float = 0
    overallSummary: Optional[str] = None
    overallRecommendations: List[str] = []
    totalFiles: int = 0
    totalIssues: int = 0
    files: List[FileReview] = []