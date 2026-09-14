from app.config.settings import settings
from rq import Queue
from redis import Redis

redisconn = Redis.from_url(settings.REDIS_URL, decode_responses=False)
DEFAULT_JOB_TIMEOUT = 30 * 60      
DEFAULT_RESULT_TTL = 24 * 60 * 60 
DEFAULT_FAILURE_TTL = 24 * 60 * 60 

repository_queue = Queue("repository-index", connection=redisconn)
analysis_queue = Queue("analysis", connection=redisconn)

