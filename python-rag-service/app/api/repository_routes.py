from fastapi import APIRouter, HTTPException
from app.schemas.repository_request import RepositoryRequest
from app.schemas.repository_response import RepositoryResponse
from app.queues.redis_queue import (
    repository_queue, redisconn,
    DEFAULT_FAILURE_TTL, DEFAULT_JOB_TIMEOUT, DEFAULT_RESULT_TTL,
)
from app.workers.repository_worker import process_repository
from rq import Retry
from rq.job import Job
from rq.exceptions import NoSuchJobError

router = APIRouter()

IN_PROGRESS_STATUSES = {"queued", "started", "deferred"}


@router.post("/index-repository", status_code=202, response_model=RepositoryResponse)
async def index_repository(request: RepositoryRequest):
    try:
        job_id = f"repository-index-{request.repository_id}"
        existing_job = None
        
        try:
            existing_job = Job.fetch(job_id, connection=redisconn)
        except NoSuchJobError:
            existing_job = None

        if existing_job is not None and existing_job.get_status() in IN_PROGRESS_STATUSES:
            return RepositoryResponse(
                repository_id=request.repository_id,
                job_id=existing_job.id,
                success=True,
                queue_name=repository_queue.name,
                message="An indexing job for this repository is already in progress.",
            )

        job = repository_queue.enqueue(
            process_repository,
            request.model_dump(),
            job_id=job_id,
            job_timeout=DEFAULT_JOB_TIMEOUT,
            result_ttl=DEFAULT_RESULT_TTL,
            failure_ttl=DEFAULT_FAILURE_TTL,
            retry=Retry(max=2, interval=[10, 30]),
        )

        return RepositoryResponse(
            repository_id=request.repository_id,
            job_id=job.id,
            success=True,
            queue_name=repository_queue.name,
            message="Repository indexing request has been queued for further processing.",
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))