from typing import List, Dict, Any, Tuple
from pydantic import BaseModel
from app.services.llm_client import llm_client

class ProfileData(BaseModel):
    budget: float
    max_distance_km: float
    amenities: List[str]

class ListingData(BaseModel):
    price: float
    distance_km: float
    amenities: List[str]
    review_score: float = 0.0  # 0 to 10
    safety_score: float = 0.0  # 0 to 10

class ScoreResult(BaseModel):
    score: float
    breakdown: Dict[str, float]
    explanation: str

async def calculate_suitability_score(
    profile: ProfileData,
    listing: ListingData,
    use_llm: bool = True
) -> ScoreResult:
    # 1. Budget Score (40%)
    # If price <= budget, 100%. If price is up to 30% over budget, scales down to 0.
    if listing.price <= profile.budget:
        budget_score = 100.0
    elif profile.budget <= 0:
        budget_score = 0.0
    else:
        overage = (listing.price - profile.budget) / profile.budget
        budget_score = max(0.0, 100.0 - (overage / 0.3 * 100))
        
    # 2. Distance Score (20%)
    # If distance <= max_distance_km, 100%. If over up to 50%, scales down.
    if listing.distance_km <= profile.max_distance_km:
        distance_score = 100.0
    elif profile.max_distance_km <= 0:
        distance_score = 0.0
    else:
        overage = (listing.distance_km - profile.max_distance_km) / profile.max_distance_km
        distance_score = max(0.0, 100.0 - (overage / 0.5 * 100))
        
    # 3. Amenities Score (20%)
    if not profile.amenities:
        amenities_score = 100.0
    else:
        matched = sum(1 for a in profile.amenities if a in listing.amenities)
        amenities_score = (matched / len(profile.amenities)) * 100.0
        
    # 4. Reviews (10%)
    # Assuming review_score is 0-10.
    reviews_score = listing.review_score * 10.0
    
    # 5. Safety (10%)
    safety_score = listing.safety_score * 10.0
    
    total_score = (
        budget_score * 0.40 +
        distance_score * 0.20 +
        amenities_score * 0.20 +
        reviews_score * 0.10 +
        safety_score * 0.10
    )
    
    breakdown = {
        "budget": budget_score,
        "distance": distance_score,
        "amenities": amenities_score,
        "reviews": reviews_score,
        "safety": safety_score
    }
    
    explanation = "Fast recompute triggered; explanation omitted."
    if use_llm:
        prompt = f"""
        Profile: Budget {profile.budget}, Max Dist {profile.max_distance_km}km, Amenities {profile.amenities}
        Listing: Price {listing.price}, Dist {listing.distance_km}km, Amenities {listing.amenities}, Reviews {listing.review_score}/10, Safety {listing.safety_score}/10
        Score: {total_score:.1f}/100
        
        Write exactly 1-2 short sentences explaining why it got this score based on the profile matching. 
        """
        messages = [{"role": "user", "content": prompt}]
        try:
            explanation = await llm_client.call_llm(messages)
            explanation = explanation.strip()
        except Exception:
            explanation = "Unable to generate explanation."
            
    return ScoreResult(
        score=round(total_score, 1),
        breakdown=breakdown,
        explanation=explanation
    )
