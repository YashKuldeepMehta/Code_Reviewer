from fastapi import APIRouter, HTTPException
from app.schemas.analysis_request import AnalysisRequest
from app.queues.redis_queue import analysis_queue, DEFAULT_JOB_TIMEOUT, DEFAULT_RESULT_TTL, DEFAULT_FAILURE_TTL
from app.workers.analysis_worker import process_analysis
from rq.job import Job
from app.queues.redis_queue import redisconn

router = APIRouter()

@router.post("/analyze", status_code=202)
async def analyze_pull_request(request: AnalysisRequest):
    try:
        job = analysis_queue.enqueue(
            process_analysis,
            request.model_dump(),
            job_timeout=DEFAULT_JOB_TIMEOUT,
            result_ttl=DEFAULT_RESULT_TTL,
            failure_ttl=DEFAULT_FAILURE_TTL,
        )
        return {
            "job_id": job.id,
            "queue_name": analysis_queue.name,
            "message": "Analysis request has been queued.",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@router.get("/analyze/{job_id}")
async def get_analysis_status(job_id: str):
    try:
        job = Job.fetch(job_id, connection=redisconn)
    except Exception:
        raise HTTPException(status_code=404, detail="Job not found.")

    return {
        "job_id": job.id,
        "status": job.get_status(),
        "result": job.result,
        "error": str(job.exc_info) if job.is_failed else None,
    }