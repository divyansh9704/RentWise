from fastapi import APIRouter
from pydantic import BaseModel
from app.services.scoring import ProfileData, ListingData, ScoreResult, calculate_suitability_score

router = APIRouter(prefix="/score", tags=["score"])

class ScoreRequest(BaseModel):
    profile: ProfileData
    listing: ListingData

@router.post("", response_model=ScoreResult)
async def score_listing(req: ScoreRequest):
    return await calculate_suitability_score(req.profile, req.listing, use_llm=True)

@router.post("/recompute", response_model=ScoreResult)
async def recompute_score(req: ScoreRequest):
    return await calculate_suitability_score(req.profile, req.listing, use_llm=False)
