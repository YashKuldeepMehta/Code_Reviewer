from rq import SimpleWorker
from app.queues.redis_queue import  redisconn, repository_queue, analysis_queue

worker = SimpleWorker([repository_queue,analysis_queue], connection=redisconn)
print("Worker started. Processing jobs...")
worker.work()