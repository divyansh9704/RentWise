from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers.ask import router as ask_router
from .routers.score import router as score_router
from .routers.reviews import router as reviews_router
from .routers.maps import router as maps_router
from .routers.intelligence import router as intelligence_router

app = FastAPI(
    title="RENTIQ AI Service",
    description="AI-powered rental decision engine — review summarization, suitability scoring, and distance calculations for housing",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ask_router)
app.include_router(score_router)
app.include_router(reviews_router)
app.include_router(maps_router)
app.include_router(intelligence_router)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}
