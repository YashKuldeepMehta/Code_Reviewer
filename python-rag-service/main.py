from fastapi import FastAPI
from app.api.health_routes import router as health_router
from app.api.repository_routes import router as repository_router
from app.api.analysis_routes import router as analysis_router

app = FastAPI(title="Python Rag Service")
app.include_router(health_router)
app.include_router(repository_router)
app.include_router(analysis_router)

@app.get("/")
async def root():
    return {"message": "Python Service Up and Running"}


