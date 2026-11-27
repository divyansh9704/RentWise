import math
import logging
from typing import Dict, Any, List, Optional
import httpx
from pydantic import BaseModel
from app.config import settings

logger = logging.getLogger(__name__)

class PlaceItem(BaseModel):
    id: str
    name: str
    category: str  # 'PLACES' | 'AREAS' | 'LANDMARKS'
    type: str      # 'university', 'college', 'office', 'locality', 'metro_station', 'hospital', etc.
    address: str
    city: Optional[str] = None
    state: Optional[str] = None
    postcode: Optional[str] = None
    lat: float
    lng: float

class GeocodeResult(BaseModel):
    lat: float
    lng: float
    address: str
    name: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postcode: Optional[str] = None
    category: Optional[str] = None

class CommuteModeInfo(BaseModel):
    mode: str
    label: str
    icon: str
    distance_km: float
    duration_min: int
    monthly_cost: int
    description: str

class CommuteResult(BaseModel):
    distance_km: float
    straight_distance_km: float
    modes: List[CommuteModeInfo]
    fallback_used: bool

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance between two points in km."""
    R = 6371.0 # Earth radius in km
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
        
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

def categorize_osm_feature(osm_key: str, osm_value: str, name: str) -> tuple[str, str]:
    """Categorize OpenStreetMap tag into PLACES, AREAS, or LANDMARKS."""
    val = (osm_value or "").lower()
    key = (osm_key or "").lower()
    name_lower = (name or "").lower()

    # Education / Workplaces -> PLACES
    if val in ['university', 'college', 'school', 'kindergarten', 'research_institute'] or \
       'university' in name_lower or 'college' in name_lower or 'institute' in name_lower or 'campus' in name_lower:
        return 'PLACES', 'university' if 'univ' in name_lower or val == 'university' else 'college'

    if val in ['commercial', 'office', 'industrial', 'company', 'tech_park', 'it_park', 'business_park'] or \
       'technopark' in name_lower or 'tech park' in name_lower or 'cyber city' in name_lower or 'infotech' in name_lower or 'infosys' in name_lower or 'tcs' in name_lower or 'wipro' in name_lower:
        return 'PLACES', 'office'

    if val in ['hospital', 'clinic', 'doctors']:
        return 'LANDMARKS', 'hospital'

    # Transit & Landmarks -> LANDMARKS
    if val in ['station', 'subway', 'halt', 'tram_stop'] or key == 'railway' or 'metro' in name_lower or 'station' in name_lower:
        return 'LANDMARKS', 'metro_station'

    if val in ['aerodrome', 'airport'] or 'airport' in name_lower:
        return 'LANDMARKS', 'airport'

    if val in ['mall', 'supermarket', 'stadium', 'park', 'attraction', 'monument', 'memorial'] or key == 'tourism':
        return 'LANDMARKS', 'landmark'

    # Localities & Sectors -> AREAS
    if val in ['suburb', 'neighbourhood', 'locality', 'quarter', 'district', 'city', 'town', 'village'] or \
       'sector' in name_lower or 'phase' in name_lower or 'nagar' in name_lower or 'vihar' in name_lower or 'enclave' in name_lower or 'colony' in name_lower or 'layout' in name_lower:
        return 'AREAS', 'locality'

    return 'AREAS', 'locality'

def format_clean_address(props: Dict[str, Any], raw_name: str) -> str:
    """Build a readable, deduplicated Indian address string."""
    parts = []
    
    # Name / Locality
    name = props.get("name") or raw_name
    if name:
        parts.append(name)
        
    street = props.get("street")
    if street and street != name:
        parts.append(street)
        
    district = props.get("district")
    if district and district not in parts:
        parts.append(district)
        
    city = props.get("city") or props.get("county")
    if city and city not in parts:
        parts.append(city)
        
    state = props.get("state")
    if state and state not in parts:
        parts.append(state)
        
    postcode = props.get("postcode")
    if postcode:
        parts.append(str(postcode))
        
    if not any("india" in p.lower() for p in parts):
        parts.append("India")
        
    return ", ".join(parts)

async def search_places(query: str, limit: int = 8, lat: Optional[float] = None, lon: Optional[float] = None) -> List[PlaceItem]:
    """
    Search places dynamically across India using Photon API (OpenStreetMap data) with Nominatim fallback.
    Works for any city, locality, university, office, metro station, landmark, pin code or address.
    """
    results: List[PlaceItem] = []
    q = query.strip()
    if not q:
        return results

    # Strategy 1: Photon API (Fast, comprehensive, supports fuzzy matching and proximity)
    try:
        params: Dict[str, Any] = {
            "q": q,
            "limit": limit,
            "lang": "en"
        }
        # If user has a current lat/lon context, bias search near it
        if lat is not None and lon is not None:
            params["lat"] = lat
            params["lon"] = lon
            
        async with httpx.AsyncClient(timeout=4.5) as client:
            resp = await client.get("https://photon.komoot.io/api/", params=params)
            if resp.status_code == 200:
                data = resp.json()
                features = data.get("features", [])
                for feat in features:
                    props = feat.get("properties", {})
                    coords = feat.get("geometry", {}).get("coordinates", [0, 0])
                    
                    # Ensure coordinates are valid [lng, lat]
                    if len(coords) >= 2 and coords[0] and coords[1]:
                        lng, lat_val = float(coords[0]), float(coords[1])
                        name = props.get("name") or props.get("street") or props.get("district") or q
                        category, place_type = categorize_osm_feature(
                            props.get("osm_key", ""),
                            props.get("osm_value", ""),
                            name
                        )
                        formatted_addr = format_clean_address(props, name)
                        
                        item = PlaceItem(
                            id=f"osm-{props.get('osm_type', 'N')}-{props.get('osm_id', len(results)+1)}",
                            name=name,
                            category=category,
                            type=place_type,
                            address=formatted_addr,
                            city=props.get("city") or props.get("district") or props.get("county"),
                            state=props.get("state"),
                            postcode=props.get("postcode"),
                            lat=round(lat_val, 6),
                            lng=round(lng, 6)
                        )
                        # Avoid duplicates
                        if not any(r.lat == item.lat and r.lng == item.lng for r in results):
                            results.append(item)
    except Exception as e:
        logger.warning(f"Photon places search exception: {e}")

    # Strategy 2: If Photon returned nothing or failed, fallback to OpenStreetMap Nominatim
    if not results:
        try:
            headers = {"User-Agent": "RentWise-Rental-Platform/1.0 (contact@rentwise.in)"}
            nominatim_params = {
                "q": q,
                "format": "json",
                "addressdetails": 1,
                "countrycodes": "in",
                "limit": limit
            }
            async with httpx.AsyncClient(timeout=5.0) as client:
                resp = await client.get("https://nominatim.openstreetmap.org/search", params=nominatim_params, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    for item in data:
                        addr = item.get("address", {})
                        name = item.get("name") or addr.get("road") or addr.get("suburb") or item.get("display_name", q).split(",")[0]
                        category, place_type = categorize_osm_feature(
                            item.get("class", ""),
                            item.get("type", ""),
                            name
                        )
                        results.append(PlaceItem(
                            id=f"nom-{item.get('osm_id', len(results)+1)}",
                            name=name,
                            category=category,
                            type=place_type,
                            address=item.get("display_name", q),
                            city=addr.get("city") or addr.get("town") or addr.get("state_district"),
                            state=addr.get("state"),
                            postcode=addr.get("postcode"),
                            lat=round(float(item["lat"]), 6),
                            lng=round(float(item["lon"]), 6)
                        ))
        except Exception as e:
            logger.warning(f"Nominatim search fallback failed: {e}")

    return results

async def reverse_geocode_coords(lat: float, lng: float) -> Optional[GeocodeResult]:
    """
    Reverse geocode coordinates into a clean address and locality for 'Use my current location'.
    """
    headers = {"User-Agent": "RentWise-Rental-Platform/1.0 (contact@rentwise.in)"}
    try:
        params = {
            "lat": lat,
            "lon": lng,
            "format": "json",
            "addressdetails": 1
        }
        async with httpx.AsyncClient(timeout=4.5) as client:
            resp = await client.get("https://nominatim.openstreetmap.org/reverse", params=params, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                addr = data.get("address", {})
                
                # Extract clean local title
                name = (
                    addr.get("suburb") or
                    addr.get("neighbourhood") or
                    addr.get("road") or
                    addr.get("residential") or
                    addr.get("commercial") or
                    addr.get("city") or
                    "Detected Location"
                )
                city = addr.get("city") or addr.get("town") or addr.get("county") or addr.get("state_district")
                state = addr.get("state")
                postcode = addr.get("postcode")
                display_name = data.get("display_name", f"{name}, {city}, {state}")
                
                return GeocodeResult(
                    lat=lat,
                    lng=lng,
                    name=name,
                    city=city,
                    state=state,
                    postcode=postcode,
                    address=display_name,
                    category='AREAS'
                )
    except Exception as e:
        logger.warning(f"Reverse geocode failed: {e}")

    return GeocodeResult(
        lat=lat,
        lng=lng,
        name="Detected Location",
        address=f"Location ({lat:.4f}, {lng:.4f})"
    )

async def get_nearby_pois(lat: float, lng: float, category_type: str = 'college', radius_km: float = 5.0) -> List[PlaceItem]:
    """
    Discover real nearby POIs around coordinates:
    - 'college': universities, colleges, campuses
    - 'office': tech parks, IT corridors, business centers
    - 'metro': metro stations, railway stations
    - 'landmark': major local hospitals, malls, landmarks
    """
    search_keywords = {
        'college': ['university', 'college', 'institute of technology'],
        'office': ['tech park', 'cyber city', 'business park', 'infotech'],
        'metro': ['metro station', 'railway station'],
        'landmark': ['hospital', 'mall', 'centre']
    }
    
    keywords = search_keywords.get(category_type, ['college', 'metro'])
    pois: List[PlaceItem] = []
    
    for kw in keywords[:2]:
        items = await search_places(f"{kw}", limit=4, lat=lat, lon=lng)
        for item in items:
            dist = haversine_distance(lat, lng, item.lat, item.lng)
            if dist <= radius_km and not any(p.name == item.name for p in pois):
                pois.append(item)
                
    return pois[:6]

async def calculate_commute_modes(origin_lat: float, origin_lng: float, dest_lat: float, dest_lng: float) -> CommuteResult:
    """
    Calculate realistic distance, commute times, and monthly transportation costs across 5 transit modes.
    """
    straight_dist = haversine_distance(origin_lat, origin_lng, dest_lat, dest_lng)
    
    # Road network winding factor in Indian urban areas is ~1.25x to 1.35x
    road_dist = straight_dist * 1.30
    
    # 1. Walk: ~4.5 km/h, 0 cost
    walk_min = max(2, int((road_dist / 4.5) * 60))
    
    # 2. Bicycle: ~15 km/h, 0 cost
    cycle_min = max(2, int((road_dist / 15.0) * 60))
    
    # 3. Two-wheeler / Bike: ~28 km/h, ~₹4.5/km fuel -> ~26 working days * 2 trips
    bike_min = max(3, int((road_dist / 28.0) * 60) + 2) # +2 min parking/traffic buffer
    bike_monthly = max(500, min(3500, int(road_dist * 4.5 * 2 * 26)))
    
    # 4. Metro / Rapid Transit: ~30 km/h, ~₹3/km -> ~24 working days * 2 trips
    metro_min = max(5, int((road_dist / 30.0) * 60) + 4) # +4 min station access buffer
    metro_monthly = max(600, min(2200, int(road_dist * 3.0 * 2 * 24)))
    
    # 5. Car / Cab: ~22 km/h, ~₹12/km -> ~22 working days * 2 trips
    cab_min = max(4, int((road_dist / 22.0) * 60) + 3)
    cab_monthly = max(1500, min(8000, int(road_dist * 12.0 * 2 * 22)))
    
    modes: List[CommuteModeInfo] = [
        CommuteModeInfo(
            mode="walk",
            label="Walking",
            icon="🚶",
            distance_km=round(road_dist, 2),
            duration_min=walk_min,
            monthly_cost=0,
            description="Healthy & ₹0 commute" if road_dist <= 2.0 else "Distant walk"
        ),
        CommuteModeInfo(
            mode="metro",
            label="Metro / Transit",
            icon="🚇",
            distance_km=round(road_dist, 2),
            duration_min=metro_min,
            monthly_cost=metro_monthly,
            description="Fastest & traffic-free"
        ),
        CommuteModeInfo(
            mode="bike",
            label="Bike / Two-Wheeler",
            icon="🛵",
            distance_km=round(road_dist, 2),
            duration_min=bike_min,
            monthly_cost=bike_monthly,
            description="Economical & flexible"
        ),
        CommuteModeInfo(
            mode="bicycle",
            label="Cycling",
            icon="🚲",
            distance_km=round(road_dist, 2),
            duration_min=cycle_min,
            monthly_cost=0,
            description="Eco-friendly student favorite"
        ),
        CommuteModeInfo(
            mode="cab",
            label="Cab / Auto",
            icon="🚕",
            distance_km=round(road_dist, 2),
            duration_min=cab_min,
            monthly_cost=cab_monthly,
            description="Direct doorstep comfort"
        ),
    ]
    
    return CommuteResult(
        distance_km=round(road_dist, 2),
        straight_distance_km=round(straight_dist, 2),
        modes=modes,
        fallback_used=False
    )
