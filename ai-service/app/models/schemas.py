from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str
    content: str


class AskRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=4, ge=1, le=20)
    conversation_history: Optional[List[ChatMessage]] = None
    saved_listing_ids: Optional[List[int]] = None
    comparison_listing_ids: Optional[List[int]] = None
    active_destination: Optional[Dict[str, Any]] = None
    user_priorities: Optional[Dict[str, Any]] = None
    rental_dna: Optional[str] = None
    recommendation_mode: Optional[str] = "flexible"


class ListingResult(BaseModel):
    id: int
    title: str
    neighbourhood: Optional[str] = None
    address: Optional[str] = None
    price: Optional[float] = None
    type: Optional[str] = "RENTAL"
    room_type: Optional[str] = None
    description: Optional[str] = None
    imageUrl: Optional[str] = None
    food_included: Optional[bool] = False
    internet_included: Optional[bool] = False
    electricity_avg: Optional[float] = 1000.0
    food_avg: Optional[float] = 3500.0
    internet_avg: Optional[float] = 600.0
    safety_score: Optional[float] = 4.8
    amenities: Optional[List[str]] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    distance_km: Optional[float] = None
    true_cost: Optional[float] = None
    ai_reasons: Optional[List[str]] = None


class AskResponse(BaseModel):
    answer: str
    listings: List[ListingResult]
    query_time_ms: float
    suggested_followups: Optional[List[str]] = None
