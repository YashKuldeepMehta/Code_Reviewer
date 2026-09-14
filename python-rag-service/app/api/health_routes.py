from fastapi import APIRouter
from app.queues.redis_queue import redisconn
from app.config.settings import settings

router = APIRouter(
    prefix = "/health",
    tags =  ["Checking Health"]
)

@router.get("/")
async def health_check():
    try:
        redisconn.ping()
        redis_status = "Redis running"
    except Exception as e:
        redis_status = f"Redis not running: {str(e)}"
    return{
        "status": "Healthy",
        "message": "Service is running. Health Check successful",
        "redis status" : redis_status,
        "Host" : settings.HOST
    }



