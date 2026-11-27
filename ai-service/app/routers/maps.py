from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from app.services.maps_client import (
    search_places,
    reverse_geocode_coords,
    get_nearby_pois,
    calculate_commute_modes,
    PlaceItem,
    GeocodeResult,
    CommuteResult
)

router = APIRouter(prefix="/maps", tags=["maps"])

class CommuteRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    dest_lat: float
    dest_lng: float

class LegacyDistanceRequest(BaseModel):
    origin_lat: float
    origin_lng: float
    dest_lat: float
    dest_lng: float

class LegacyDistanceResult(BaseModel):
    distance_km: float
    duration_min: float
    fallback_used: bool

@router.get("/autocomplete", response_model=List[PlaceItem])
async def autocomplete_places(
    q: str = Query(..., min_length=1, description="Search query for university, office, locality, landmark, or city"),
    lat: Optional[float] = Query(None, description="Optional user latitude context for proximity bias"),
    lng: Optional[float] = Query(None, description="Optional user longitude context for proximity bias"),
    limit: int = Query(8, ge=1, le=20)
):
    """
    Dynamically searches real places, universities, IT parks, metro stations, localities across India using OpenStreetMap & Photon.
    """
    return await search_places(query=q, limit=limit, lat=lat, lon=lng)

@router.get("/reverse", response_model=GeocodeResult)
async def reverse_geocode(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180)
):
    """
    Reverse geocodes latitude/longitude coordinates into a clean Indian locality, city, and formatted address.
    """
    res = await reverse_geocode_coords(lat, lng)
    if not res:
        raise HTTPException(status_code=404, detail="Coordinates could not be reverse-geocoded")
    return res

@router.get("/nearby", response_model=List[PlaceItem])
async def nearby_places(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    type: str = Query("college", pattern="^(college|office|metro|landmark)$"),
    radius_km: float = Query(5.0, ge=0.5, le=30.0)
):
    """
    Discovers real nearby colleges, IT parks/offices, metro stations, or landmarks around given coordinates.
    """
    return await get_nearby_pois(lat, lng, category_type=type, radius_km=radius_km)

@router.post("/commute", response_model=CommuteResult)
async def calculate_commute(req: CommuteRequest):
    """
    Calculates distance, commute time, and estimated monthly costs for 5 transport modes (walk, bike, metro, bicycle, cab).
    """
    return await calculate_commute_modes(
        origin_lat=req.origin_lat,
        origin_lng=req.origin_lng,
        dest_lat=req.dest_lat,
        dest_lng=req.dest_lng
    )

# Backward-compatible legacy endpoints
@router.get("/geocode", response_model=GeocodeResult)
async def geocode(q: str = Query(..., min_length=1)):
    places = await search_places(query=q, limit=1)
    if not places:
        raise HTTPException(status_code=404, detail="Address not found")
    p = places[0]
    return GeocodeResult(
        lat=p.lat,
        lng=p.lng,
        address=p.address,
        name=p.name,
        city=p.city,
        state=p.state,
        postcode=p.postcode,
        category=p.category
    )

@router.post("/distance", response_model=LegacyDistanceResult)
async def calculate_distance(req: LegacyDistanceRequest):
    commute = await calculate_commute_modes(
        req.origin_lat, req.origin_lng,
        req.dest_lat, req.dest_lng
    )
    # Default to driving/bike duration
    bike_mode = next((m for m in commute.modes if m.mode == "bike"), commute.modes[0])
    return LegacyDistanceResult(
        distance_km=commute.distance_km,
        duration_min=float(bike_mode.duration_min),
        fallback_used=commute.fallback_used
    )
