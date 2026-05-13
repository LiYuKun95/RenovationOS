from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
from app.services.cache import cache_service
from app.services.storage import storage_service
from app.routers import auth, projects, tasks, photos, issues, checklists
from app.schemas import HealthResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await cache_service.connect()
    storage_service.connect()
    yield
    await cache_service.disconnect()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered renovation workflow system for construction management",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(projects.router, prefix="/api")
app.include_router(tasks.router, prefix="/api")
app.include_router(photos.router, prefix="/api")
app.include_router(issues.router, prefix="/api")
app.include_router(checklists.router, prefix="/api")


@app.get("/", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="healthy",
        version=settings.APP_VERSION,
        services={
            "database": "connected",
            "redis": "connected" if cache_service.client else "disconnected",
            "minio": "connected"
        }
    )


@app.get("/api/health", response_model=HealthResponse)
async def api_health():
    return await health_check()
