from typing import List
from pydantic import BaseModel
from app.services.llm_client import llm_client

class ReviewSummary(BaseModel):
    overall_summary: str
    pros: List[str]
    cons: List[str]

async def summarize_reviews(reviews: List[str]) -> ReviewSummary:
    if not reviews:
        return ReviewSummary(overall_summary="No reviews available.", pros=[], cons=[])
        
    reviews_text = "\n\n".join([f"Review {i+1}: {r}" for i, r in enumerate(reviews)])
    
    prompt = f"""
    Summarize the following rental reviews. Extract a brief overall summary (2-3 sentences), a list of pros, and a list of cons.
    Return the result in JSON format matching this schema:
    {{
        "overall_summary": "string",
        "pros": ["string", "string"],
        "cons": ["string", "string"]
    }}
    
    Reviews:
    {reviews_text}
    """
    
    messages = [{"role": "user", "content": prompt}]
    
    result = await llm_client.call_llm(messages, response_model=ReviewSummary, json_mode=True)
    return result
