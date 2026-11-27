from fastapi import APIRouter
from typing import List
from pydantic import BaseModel
from app.services.review_summarizer import summarize_reviews, ReviewSummary

router = APIRouter(prefix="/reviews", tags=["reviews"])

class ReviewsRequest(BaseModel):
    reviews: List[str]

@router.post("/summarize", response_model=ReviewSummary)
async def summarize(req: ReviewsRequest):
    return await summarize_reviews(req.reviews)
