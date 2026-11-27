import json
import logging
import math
import re
from typing import List, Optional, Tuple, Dict, Any
import httpx
import psycopg2
from ..config import settings
from ..models.schemas import ListingResult, ChatMessage

logger = logging.getLogger(__name__)

# Predefined coordinates for Indian tech hubs and university corridors across all covered cities
KNOWN_INDIAN_HUBS = [
    # NOIDA & GREATER NOIDA & GHAZIABAD
    ("Jaypee Institute of Information Technology", 28.6300, 77.3721, "Noida"),
    ("Jaypee College", 28.6300, 77.3721, "Noida"),
    ("JIIT", 28.6300, 77.3721, "Noida"),
    ("Amity University", 28.5432, 77.3327, "Noida"),
    ("Sector 62", 28.6211, 77.3643, "Noida"),
    ("Sector 63", 28.6255, 77.3820, "Noida"),
    ("Sector 44", 28.5550, 77.3360, "Noida"),
    ("Sector 15", 28.5833, 77.3150, "Noida"),
    ("Sector 18", 28.5700, 77.3200, "Noida"),
    ("Sector 137", 28.5080, 77.4050, "Noida"),
    ("Sector 76", 28.5710, 77.3820, "Noida"),
    ("Sector 128", 28.5135, 77.3620, "Noida"),
    ("Sector 135", 28.4980, 77.4090, "Noida"),
    ("Knowledge Park", 28.4680, 77.4950, "Greater Noida"),
    ("Pari Chowk", 28.4720, 77.5120, "Greater Noida"),
    ("Alpha 1", 28.4760, 77.5040, "Greater Noida"),
    ("Alpha", 28.4760, 77.5040, "Greater Noida"),
    ("Beta 1", 28.4820, 77.5080, "Greater Noida"),
    ("Beta", 28.4820, 77.5080, "Greater Noida"),
    ("Greater Noida", 28.4740, 77.5030, "Greater Noida"),
    ("Indirapuram", 28.6410, 77.3780, "Ghaziabad"),
    ("Vaishali", 28.6470, 77.3390, "Ghaziabad"),
    ("Kaushambi", 28.6495, 77.3190, "Ghaziabad"),
    ("Ghaziabad", 28.6692, 77.4538, "Ghaziabad"),
    ("Noida Expressway", 28.5100, 77.3600, "Noida"),
    ("Noida", 28.5355, 77.3910, "Noida"),

    # BENGALURU
    ("Koramangala", 12.9352, 77.6245, "Bengaluru"),
    ("Christ University", 12.9340, 77.6060, "Bengaluru"),
    ("Christ College", 12.9340, 77.6060, "Bengaluru"),
    ("HSR Layout", 12.9121, 77.6446, "Bengaluru"),
    ("HSR", 12.9121, 77.6446, "Bengaluru"),
    ("Electronic City", 12.8452, 77.6602, "Bengaluru"),
    ("Whitefield", 12.9698, 77.7499, "Bengaluru"),
    ("ITPL", 12.9698, 77.7499, "Bengaluru"),
    ("Marathahalli", 12.9560, 77.7011, "Bengaluru"),
    ("Bellandur", 12.9260, 77.6762, "Bengaluru"),
    ("BTM Layout", 12.9166, 77.6101, "Bengaluru"),
    ("BTM", 12.9166, 77.6101, "Bengaluru"),
    ("Indiranagar", 12.9784, 77.6408, "Bengaluru"),
    ("JP Nagar", 12.9063, 77.5857, "Bengaluru"),
    ("Yelahanka", 13.1007, 77.5963, "Bengaluru"),
    ("Hebbal", 13.0358, 77.5970, "Bengaluru"),
    ("Manyata Tech Park", 13.0475, 77.6200, "Bengaluru"),
    ("Manyata", 13.0475, 77.6200, "Bengaluru"),
    ("PES University", 12.9344, 77.5345, "Bengaluru"),
    ("RV College of Engineering", 12.9237, 77.4987, "Bengaluru"),
    ("BMS College", 12.9416, 77.5658, "Bengaluru"),
    ("IISc", 13.0219, 77.5671, "Bengaluru"),
    ("Bengaluru", 12.9716, 77.5946, "Bengaluru"),
    ("Bangalore", 12.9716, 77.5946, "Bengaluru"),

    # DELHI / NCR
    ("Mukherjee Nagar", 28.7110, 77.2140, "Delhi"),
    ("GTB Nagar", 28.6980, 77.2060, "Delhi"),
    ("Hudson Lane", 28.6980, 77.2060, "Delhi"),
    ("North Delhi", 28.6900, 77.2100, "Delhi"),
    ("South Delhi", 28.5400, 77.2100, "Delhi"),
    ("Hauz Khas", 28.5494, 77.2001, "Delhi"),
    ("Saket", 28.5244, 77.2066, "Delhi"),
    ("Dwarka", 28.5823, 77.0500, "Delhi"),
    ("Rohini", 28.7160, 77.1170, "Delhi"),
    ("Laxmi Nagar", 28.6300, 77.2770, "Delhi"),
    ("Rajouri Garden", 28.6470, 77.1200, "Delhi"),
    ("Cyber City", 28.4950, 77.0895, "Gurgaon"),
    ("DLF Phase 2", 28.4950, 77.0895, "Gurgaon"),
    ("Sector 56", 28.4285, 77.1005, "Gurgaon"),
    ("Gurgaon", 28.4595, 77.0266, "Gurgaon"),
    ("Gurugram", 28.4595, 77.0266, "Gurgaon"),
    ("Delhi", 28.6139, 77.2090, "Delhi"),

    # HYDERABAD
    ("Gachibowli", 17.4401, 78.3489, "Hyderabad"),
    ("Hitec City", 17.4435, 78.3772, "Hyderabad"),
    ("Madhapur", 17.4483, 78.3915, "Hyderabad"),
    ("Kondapur", 17.4699, 78.3578, "Hyderabad"),
    ("Kukatpally", 17.4849, 78.4138, "Hyderabad"),
    ("Ameerpet", 17.4375, 78.4482, "Hyderabad"),
    ("IIIT Hyderabad", 17.4450, 78.3489, "Hyderabad"),
    ("University of Hyderabad", 17.4600, 78.3300, "Hyderabad"),
    ("Financial District", 17.4250, 78.3410, "Hyderabad"),
    ("Mindspace", 17.4435, 78.3772, "Hyderabad"),
    ("Hyderabad", 17.3850, 78.4867, "Hyderabad"),

    # PUNE
    ("Hinjawadi", 18.5913, 73.7389, "Pune"),
    ("Hinjewadi", 18.5913, 73.7389, "Pune"),
    ("Infosys Hinjewadi", 18.5913, 73.7389, "Pune"),
    ("Wakad", 18.5987, 73.7686, "Pune"),
    ("Baner", 18.5590, 73.7868, "Pune"),
    ("Kharadi", 18.5515, 73.9348, "Pune"),
    ("Viman Nagar", 18.5679, 73.9143, "Pune"),
    ("Kothrud", 18.5074, 73.8077, "Pune"),
    ("COEP", 18.5308, 73.8567, "Pune"),
    ("College of Engineering Pune", 18.5308, 73.8567, "Pune"),
    ("Symbiosis", 18.5679, 73.9143, "Pune"),
    ("MIT-WPU", 18.5178, 73.8153, "Pune"),
    ("Bavdhan", 18.5135, 73.7745, "Pune"),
    ("Aundh", 18.5616, 73.8043, "Pune"),
    ("Shivajinagar", 18.5314, 73.8446, "Pune"),
    ("Koregaon Park", 18.5362, 73.8930, "Pune"),
    ("Pune", 18.5204, 73.8567, "Pune"),

    # MUMBAI
    ("Powai", 19.1176, 72.9060, "Mumbai"),
    ("Hiranandani", 19.1176, 72.9060, "Mumbai"),
    ("IIT Bombay", 19.1334, 72.9133, "Mumbai"),
    ("Andheri West", 19.1363, 72.8277, "Mumbai"),
    ("Andheri East", 19.1136, 72.8697, "Mumbai"),
    ("Andheri", 19.1363, 72.8277, "Mumbai"),
    ("Bandra West", 19.0596, 72.8295, "Mumbai"),
    ("Bandra", 19.0596, 72.8295, "Mumbai"),
    ("Vikhroli", 19.1090, 72.9270, "Mumbai"),
    ("Thane", 19.2183, 72.9781, "Mumbai"),
    ("Navi Mumbai", 19.0330, 73.0297, "Mumbai"),
    ("Chembur", 19.0522, 72.9005, "Mumbai"),
    ("Borivali", 19.2307, 72.8567, "Mumbai"),
    ("Mumbai", 19.0760, 72.8777, "Mumbai"),

    # CHENNAI
    ("OMR", 12.9348, 80.2312, "Chennai"),
    ("Thoraipakkam", 12.9348, 80.2312, "Chennai"),
    ("Velachery", 12.9815, 80.2180, "Chennai"),
    ("Guindy", 13.0067, 80.2025, "Chennai"),
    ("T Nagar", 13.0418, 80.2341, "Chennai"),
    ("Tambaram", 12.9249, 80.1000, "Chennai"),
    ("Anna Nagar", 13.0850, 80.2100, "Chennai"),
    ("Chennai", 13.0827, 80.2707, "Chennai"),

    # KOLKATA
    ("Salt Lake", 22.5800, 88.4310, "Kolkata"),
    ("Sector V", 22.5800, 88.4310, "Kolkata"),
    ("New Town", 22.5930, 88.4680, "Kolkata"),
    ("Rajarhat", 22.6180, 88.4720, "Kolkata"),
    ("Garia", 22.4640, 88.3830, "Kolkata"),
    ("Kolkata", 22.5726, 88.3639, "Kolkata"),

    # LUCKNOW
    ("Gomti Nagar", 26.8680, 81.0020, "Lucknow"),
    ("Aliganj", 26.8920, 80.9410, "Lucknow"),
    ("Indira Nagar", 26.8850, 80.9820, "Lucknow"),
    ("Hazratganj", 26.8500, 80.9440, "Lucknow"),
    ("Charbagh", 26.8320, 80.9210, "Lucknow"),
    ("Lucknow", 26.8467, 80.9462, "Lucknow"),

    # JAIPUR
    ("Malviya Nagar", 26.8540, 75.8140, "Jaipur"),
    ("MNIT", 26.8540, 75.8140, "Jaipur"),
    ("Mansarovar", 26.8610, 75.7680, "Jaipur"),
    ("Vaishali Nagar", 26.9080, 75.7480, "Jaipur"),
    ("C-Scheme", 26.9120, 75.7990, "Jaipur"),
    ("Jaipur", 26.9124, 75.7873, "Jaipur"),

    # CHANDIGARH & MOHALI
    ("Sector 15 Chandigarh", 30.7580, 76.7720, "Chandigarh"),
    ("Sector 22", 30.7320, 76.7740, "Chandigarh"),
    ("Sector 34", 30.7210, 76.7680, "Chandigarh"),
    ("Mohali", 30.7180, 76.7210, "Chandigarh"),
    ("Phase 7", 30.7180, 76.7210, "Chandigarh"),
    ("Phase 3B2", 30.7110, 76.7320, "Chandigarh"),
    ("Zirakpur", 30.6480, 76.8180, "Chandigarh"),
    ("Chandigarh", 30.7333, 76.7794, "Chandigarh"),
]


def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates road-adjusted distance between two coordinates in km."""
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c * 1.25, 1)


def parse_amenities_list(raw_amenities) -> List[str]:
    """Safely normalizes amenities from jsonb or string representation."""
    if isinstance(raw_amenities, list):
        return [str(a) for a in raw_amenities]
    if isinstance(raw_amenities, str):
        try:
            parsed = json.loads(raw_amenities)
            if isinstance(parsed, list):
                return [str(a) for a in parsed]
        except Exception:
            return [a.strip() for a in raw_amenities.replace('[', '').replace(']', '').replace('"', '').split(',') if a.strip()]
    return []


def resolve_location(
    query: str,
    history: Optional[List[ChatMessage]] = None,
    active_dest: Optional[Dict[str, Any]] = None
) -> Optional[Dict[str, Any]]:
    """Resolves geographic landmark and coordinates from query, active destination, or history."""
    q_lower = query.lower()

    # Truly unsupported places with 0 inventory
    unsupported_places = ["leh", "ladakh", "goa", "kashmir", "kanpur", "patna", "bhopal", "indore", "canada", "toronto", "usa", "london"]
    for un_p in unsupported_places:
        if re.search(r'\b' + re.escape(un_p) + r'\b', q_lower):
            return {"name": un_p.title(), "lat": None, "lng": None, "city": un_p.title(), "unsupported": True}

    # 1. Direct match in query (longest match first)
    for name, lat, lng, city in sorted(KNOWN_INDIAN_HUBS, key=lambda x: len(x[0]), reverse=True):
        if re.search(r'\b' + re.escape(name.lower()) + r'\b', q_lower):
            return {"name": name, "lat": lat, "lng": lng, "city": city, "unsupported": False}

    # 2. Check active destination passed from frontend
    if active_dest and active_dest.get("lat") and active_dest.get("lng"):
        return {
            "name": active_dest.get("name", "Current Destination"),
            "lat": float(active_dest["lat"]),
            "lng": float(active_dest["lng"]),
            "city": active_dest.get("city", "Noida"),
            "unsupported": False
        }

    # 3. Check recent conversation history for location context
    if history:
        for msg in reversed(history[-4:]):
            m_lower = msg.content.lower()
            for name, lat, lng, city in sorted(KNOWN_INDIAN_HUBS, key=lambda x: len(x[0]), reverse=True):
                if re.search(r'\b' + re.escape(name.lower()) + r'\b', m_lower):
                    return {"name": name, "lat": lat, "lng": lng, "city": city, "unsupported": False}

    return None


def extract_user_preferences(
    query: str,
    history: Optional[List[ChatMessage]] = None
) -> Dict[str, Any]:
    """Extracts budget, room type, food, amenities, transport, and intent from natural language."""
    q_lower = query.lower()
    prefs: Dict[str, Any] = {
        "budget": None,
        "room_type": None,
        "food_required": False,
        "wifi_required": False,
        "ac_required": False,
        "laundry_required": False,
        "is_cheapest_intent": False,
        "is_compare_intent": False,
        "is_saved_intent": False,
        "is_true_cost_intent": False,
        "is_unrelated_intent": False,
    }

    # Intent detection
    if re.search(r'\bcompare\b|\bwhich is better\b|\bwhich one is better\b|\bbetween these\b|\bshould i choose\b', q_lower):
        prefs["is_compare_intent"] = True
    if re.search(r'\bsaved\b|\bshortlist\b|\bmy saved\b', q_lower):
        prefs["is_saved_intent"] = True
    if re.search(r'\btrue cost\b|\bhidden cost\b|\bwhy is this expensive\b|\bbreakdown\b', q_lower):
        prefs["is_true_cost_intent"] = True
    if re.search(r'\bcheap\b|\bcheaper\b|\blowest\b|\blowest rent\b|\blowest cost\b', q_lower):
        prefs["is_cheapest_intent"] = True

    # Unrelated queries (e.g. general coding, weather, math, trivia)
    if re.search(r'\bpython\b|\bjavascript\b|\bjava\b|\bwrite code\b|\bbinary search\b|\bmerge sort\b|\bpoem\b|\bwho is\b|\bpresident\b|\bweather\b|\brecipe\b|\btranslate\b', q_lower):
        prefs["is_unrelated_intent"] = True

    # Budget extraction (e.g. 10k, 12000, under 15k, budget is 8000)
    b_match = re.search(r'(?:under|around|below|budget\s*(?:of|is)?|max|upto)?\s*₹?\s*(\d{1,2})[kK]\b', query)
    if b_match:
        prefs["budget"] = int(b_match.group(1)) * 1000
    else:
        b_match2 = re.search(r'(?:under|around|below|budget\s*(?:of|is)?|max|upto)?\s*₹?\s*(\d{4,6})\b', query)
        if b_match2:
            prefs["budget"] = int(b_match2.group(1))

    # Room Type
    if re.search(r'\bsingle\b|\bprivate room\b|\b1rk\b', q_lower):
        prefs["room_type"] = "single"
    elif re.search(r'\bdouble\b|\b2\s*sharing\b|\btwo sharing\b', q_lower):
        prefs["room_type"] = "double"
    elif re.search(r'\btriple\b|\b3\s*sharing\b|\bthree sharing\b', q_lower):
        prefs["room_type"] = "triple"
    elif re.search(r'\bflat\b|\bapartment\b|\b1bhk\b|\b2bhk\b|\b3bhk\b', q_lower):
        prefs["room_type"] = "flat"

    # Food / Mess
    if re.search(r'\bfood\b|\bmess\b|\bmeal|\btiffin\b', q_lower):
        prefs["food_required"] = True

    # Wi-Fi
    if re.search(r'\bwifi\b|\bwi-fi\b|\binternet\b', q_lower):
        prefs["wifi_required"] = True

    # AC
    if re.search(r'\bac\b|\bair condition', q_lower):
        prefs["ac_required"] = True

    # Laundry
    if re.search(r'\blaundry\b|\bwashing machine\b', q_lower):
        prefs["laundry_required"] = True

    # Conversational refinement from previous messages
    if history:
        for msg in reversed(history[-4:]):
            m_text = msg.content.lower()
            if not prefs["budget"]:
                b_hist = re.search(r'(?:under|around|below|budget\s*(?:of|is)?|max|upto)?\s*₹?\s*(\d{1,2})[kK]\b', m_text)
                if b_hist:
                    prefs["budget"] = int(b_hist.group(1)) * 1000
            if not prefs["room_type"]:
                if re.search(r'\bsingle\b', m_text):
                    prefs["room_type"] = "single"
                elif re.search(r'\bdouble\b', m_text):
                    prefs["room_type"] = "double"
                elif re.search(r'\btriple\b', m_text):
                    prefs["room_type"] = "triple"
            if not prefs["food_required"] and re.search(r'\bfood\b|\bmess\b|\bmeal', m_text):
                prefs["food_required"] = True

    return prefs


def fetch_all_indian_listings() -> List[Dict[str, Any]]:
    """
    Fetches all listings belonging to Indian cities from Neon PostgreSQL,
    STRICTLY filtering out any Canadian/non-Indian properties (lat 8-36, lon 68-98).
    """
    if settings.database_url:
        try:
            conn = psycopg2.connect(settings.database_url, connect_timeout=3)
            try:
                with conn.cursor() as cur:
                    cur.execute("""
                        SELECT id, title, description, address, neighbourhood, price, type, bedrooms, sqft,
                               latitude, longitude, image_url, electricity_avg, food_avg, internet_avg,
                               safety_score, amenities, room_type, food_included, internet_included
                        FROM listings
                        WHERE latitude BETWEEN 8.0 AND 36.0 AND longitude BETWEEN 68.0 AND 98.0
                          AND COALESCE(publication_status, 'ACTIVE') = 'ACTIVE'
                    """)
                    rows = cur.fetchall()
                    listings = []
                    for r in rows:
                        listings.append({
                            "id": r[0],
                            "title": r[1],
                            "description": r[2],
                            "address": r[3],
                            "neighbourhood": r[4],
                            "price": float(r[5]) if r[5] is not None else 0.0,
                            "type": r[6] or "RENTAL",
                            "bedrooms": r[7],
                            "sqft": r[8],
                            "latitude": float(r[9]) if r[9] is not None else None,
                            "longitude": float(r[10]) if r[10] is not None else None,
                            "imageUrl": r[11],
                            "electricity_avg": float(r[12]) if r[12] is not None else 1000.0,
                            "food_avg": float(r[13]) if r[13] is not None else 3500.0,
                            "internet_avg": float(r[14]) if r[14] is not None else 600.0,
                            "safety_score": float(r[15]) if r[15] is not None else 4.8,
                            "amenities": parse_amenities_list(r[16]),
                            "room_type": r[17] or "single",
                            "food_included": bool(r[18]),
                            "internet_included": bool(r[19]),
                        })
                    if listings:
                        return listings
            finally:
                conn.close()
        except Exception as e:
            logger.warning(f"Direct DB query failed: {e}. Falling back to Backend REST API.")

    # Fallback to Spring Boot REST API
    try:
        resp = httpx.get("http://localhost:8080/api/listings?page=0&size=250", timeout=4.0)
        if resp.status_code == 200:
            data = resp.json()
            content = data.get("content", [])
            valid_listings = []
            for item in content:
                lat = item.get("latitude")
                lng = item.get("longitude")
                if lat is not None and lng is not None:
                    # STRICT filter: only Indian bounds
                    if 8.0 <= float(lat) <= 36.0 and 68.0 <= float(lng) <= 98.0:
                        valid_listings.append({
                            "id": item.get("id"),
                            "title": item.get("title"),
                            "description": item.get("description"),
                            "address": item.get("address"),
                            "neighbourhood": item.get("neighbourhood"),
                            "price": float(item.get("price", 0.0)),
                            "type": item.get("type", "RENTAL"),
                            "bedrooms": item.get("bedrooms"),
                            "sqft": item.get("sqft"),
                            "latitude": float(lat),
                            "longitude": float(lng),
                            "imageUrl": item.get("imageUrl"),
                            "electricity_avg": float(item.get("electricityAvg", 1000.0)),
                            "food_avg": float(item.get("foodAvg", 3500.0)),
                            "internet_avg": float(item.get("internetAvg", 600.0)),
                            "safety_score": float(item.get("safetyScore", 4.8)),
                            "amenities": parse_amenities_list(item.get("amenities")),
                            "room_type": item.get("room_type", "single"),
                            "food_included": bool(item.get("foodIncluded", False)),
                            "internet_included": bool(item.get("internetIncluded", False)),
                        })
            if valid_listings:
                return valid_listings
    except Exception as e:
        logger.warning(f"REST API fallback failed: {e}")

    return []


def extract_referenced_listing_ids(query: str, history: Optional[List[ChatMessage]] = None) -> List[int]:
    """Finds referenced listing IDs from current query or previous assistant responses."""
    direct = re.findall(r'(?:listing|property|id|#)\s*#?(\d+)', query.lower())
    if direct:
        return [int(x) for x in direct]

    if history and re.search(r'\b(?:first\s*two|top\s*two|both|these\s*two|the\s*two|compare\s*them)\b', query.lower()):
        for msg in reversed(history):
            if msg.role == "assistant":
                ids = re.findall(r'\(ID:\s*(\d+)\)', msg.content)
                if len(ids) >= 2:
                    return [int(x) for x in ids[:2]]
                ids2 = re.findall(r'#?id\s*[:=]\s*(\d+)', msg.content.lower())
                if len(ids2) >= 2:
                    return [int(x) for x in ids2[:2]]
    return []


def retrieve_grounded_listings(
    query: str,
    top_k: int = 4,
    conversation_history: Optional[List[ChatMessage]] = None,
    saved_listing_ids: Optional[List[int]] = None,
    active_destination: Optional[Dict[str, Any]] = None,
    comparison_listing_ids: Optional[List[int]] = None,
    recommendation_mode: str = "flexible"
) -> Tuple[List[ListingResult], Dict[str, Any], Optional[Dict[str, Any]]]:
    """
    Main retrieval orchestrator:
    1. Extracts intent & criteria with multi-turn context.
    2. Resolves Indian location/landmark across all cities.
    3. Fetches REAL properties from Neon PostgreSQL.
    4. Computes True Cost and commute distance.
    5. Contextual comparison support for multi-listing queries.
    6. Identifies smallest relaxation suggestions if 0 matches occur.
    7. Returns grounded, validated ListingResult list.
    """
    prefs = extract_user_preferences(query, conversation_history)
    loc = resolve_location(query, conversation_history, active_destination)

    # If the user's intent is completely unrelated, return NO listings so Copilot redirects cleanly
    if prefs["is_unrelated_intent"]:
        return [], prefs, loc

    # If the user asked for an unsupported location (e.g. Leh Ladakh, Canada, etc.), return NO listings
    if loc and loc.get("unsupported"):
        return [], prefs, loc

    # Fetch 100% verified Indian properties
    all_listings = fetch_all_indian_listings()
    if not all_listings:
        return [], prefs, loc

    # Calculate distance and True Cost for all candidates
    processed: List[Dict[str, Any]] = []
    for l in all_listings:
        dist_km = 4.0
        if loc and loc.get("lat") and loc.get("lng") and l.get("latitude") and l.get("longitude"):
            dist_km = haversine_distance_km(loc["lat"], loc["lng"], l["latitude"], l["longitude"])

        base_rent = l["price"]
        elec = l["electricity_avg"]
        food = 0.0 if l["food_included"] else l["food_avg"]
        net = 0.0 if l["internet_included"] else l["internet_avg"]
        commute_cost = min(3500.0, max(600.0, round(dist_km * 3.0 * 2 * 24)))
        true_cost = base_rent + elec + food + net + commute_cost

        # Explainable reasons
        reasons: List[str] = []
        if prefs["budget"] and base_rent <= prefs["budget"]:
            reasons.append("Within your budget")
        if loc and loc.get("lat") and dist_km <= 6.0:
            reasons.append(f"{dist_km} km from {loc['name']}")
        if l["food_included"]:
            reasons.append("Food included (saves ~₹3,500/mo)")
        if l["internet_included"] or any("wifi" in a.lower() for a in l["amenities"]):
            reasons.append("High-speed Wi-Fi")
        if any("ac" in a.lower() for a in l["amenities"]):
            reasons.append("AC available")

        processed.append({
            **l,
            "dist_km": dist_km,
            "true_cost": true_cost,
            "ai_reasons": reasons[:3]
        })

    # Intent 1: User asks about their saved properties
    if prefs["is_saved_intent"] and saved_listing_ids:
        saved_items = [p for p in processed if p["id"] in saved_listing_ids]
        if saved_items:
            saved_items.sort(key=lambda x: x["true_cost"])
            results = [
                ListingResult(
                    id=x["id"],
                    title=x["title"],
                    neighbourhood=x["neighbourhood"],
                    address=x["address"],
                    price=x["price"],
                    type=x["type"],
                    room_type=x["room_type"],
                    description=x["description"],
                    imageUrl=x["imageUrl"],
                    food_included=x["food_included"],
                    internet_included=x["internet_included"],
                    electricity_avg=x["electricity_avg"],
                    food_avg=x["food_avg"],
                    internet_avg=x["internet_avg"],
                    safety_score=x["safety_score"],
                    amenities=x["amenities"],
                    latitude=x["latitude"],
                    longitude=x["longitude"],
                    distance_km=x["dist_km"],
                    true_cost=x["true_cost"],
                    ai_reasons=x["ai_reasons"]
                )
                for x in saved_items[:top_k]
            ]
            return results, prefs, loc

    # Intent 2: Contextual Comparison (e.g. "compare the first two" or explicit comparison_listing_ids)
    comp_ids = comparison_listing_ids or extract_referenced_listing_ids(query, conversation_history)
    if (prefs["is_compare_intent"] or comparison_listing_ids) and comp_ids:
        comp_items = [p for p in processed if p["id"] in comp_ids]
        if len(comp_items) >= 2:
            comp_items.sort(key=lambda x: x["true_cost"])
            results = [
                ListingResult(
                    id=x["id"],
                    title=x["title"],
                    neighbourhood=x["neighbourhood"],
                    address=x["address"],
                    price=x["price"],
                    type=x["type"],
                    room_type=x["room_type"],
                    description=x["description"],
                    imageUrl=x["imageUrl"],
                    food_included=x["food_included"],
                    internet_included=x["internet_included"],
                    electricity_avg=x["electricity_avg"],
                    food_avg=x["food_avg"],
                    internet_avg=x["internet_avg"],
                    safety_score=x["safety_score"],
                    amenities=x["amenities"],
                    latitude=x["latitude"],
                    longitude=x["longitude"],
                    distance_km=x["dist_km"],
                    true_cost=x["true_cost"],
                    ai_reasons=x["ai_reasons"]
                )
                for x in comp_items[:top_k]
            ]
            return results, prefs, loc

    # Filter by resolved location (within 35 km)
    if loc and loc.get("lat"):
        loc_filtered = [p for p in processed if p["dist_km"] <= 35.0]
        # If no properties within 35km, suggest nearest cluster
        if not loc_filtered:
            closest = min(processed, key=lambda p: p["dist_km"]) if processed else None
            if closest:
                prefs["relaxation_suggestion"] = f"No verified properties found within 35 km of {loc['name']}. Closest available cluster is in {closest['neighbourhood']} (~{closest['dist_km']:.0f} km away)."
                prefs["zero_match_reason"] = "distance"
            return [], prefs, loc
        pool = loc_filtered
    else:
        pool = processed

    # Refine by room type if requested
    if prefs["room_type"]:
        requested_room = prefs["room_type"].lower()
        rt_matches = [
            p for p in pool
            if (p.get("room_type") or "").lower() == requested_room
            or requested_room in (p.get("title") or "").lower()
        ]
        if rt_matches:
            pool = rt_matches
        else:
            avail = list(set((p.get("room_type") or "").lower() for p in pool if p.get("room_type")))
            prefs["relaxation_suggestion"] = f"No '{prefs['room_type']}' rooms currently available in this immediate radius. Available room sharing configurations: {', '.join(avail[:3])}."
            prefs["zero_match_reason"] = "room_type"
            if recommendation_mode == "strict":
                pool = []

    # Refine by food if requested
    if prefs["food_required"]:
        food_matches = [p for p in pool if p["food_included"]]
        if food_matches:
            pool = food_matches
        else:
            prefs["relaxation_suggestion"] = "No properties with bundled meals in this subset. Relaxing food to self-managed mess (approx. ₹3,500/mo allowance) opens options."
            prefs["zero_match_reason"] = "food"
            if recommendation_mode == "strict":
                pool = []

    # Refine by budget if requested
    if prefs["budget"]:
        max_allowed_budget = prefs["budget"] if recommendation_mode == "strict" else (prefs["budget"] * 1.15)
        budget_matches = [p for p in pool if p["price"] <= max_allowed_budget]
        if budget_matches:
            pool = budget_matches
        else:
            lowest = min(p["price"] for p in pool) if pool else None
            if lowest:
                prefs["relaxation_suggestion"] = f"Your target budget of ₹{prefs['budget']:,} is lower than current listings in this area. Lowest starting rent is ₹{lowest:,.0f}/month."
                prefs["zero_match_reason"] = "budget"

    # Sorting
    if prefs["is_cheapest_intent"]:
        pool.sort(key=lambda x: x["price"])
    elif prefs["is_true_cost_intent"]:
        pool.sort(key=lambda x: x["true_cost"])
    elif loc and loc.get("lat"):
        pool.sort(key=lambda x: (x["dist_km"], x["true_cost"]))
    else:
        pool.sort(key=lambda x: x["true_cost"])

    final_selection = pool[:top_k]

    results = [
        ListingResult(
            id=x["id"],
            title=x["title"],
            neighbourhood=x["neighbourhood"],
            address=x["address"],
            price=x["price"],
            type=x["type"],
            room_type=x["room_type"],
            description=x["description"],
            imageUrl=x["imageUrl"],
            food_included=x["food_included"],
            internet_included=x["internet_included"],
            electricity_avg=x["electricity_avg"],
            food_avg=x["food_avg"],
            internet_avg=x["internet_avg"],
            safety_score=x["safety_score"],
            amenities=x["amenities"],
            latitude=x["latitude"],
            longitude=x["longitude"],
            distance_km=x["dist_km"],
            true_cost=x["true_cost"],
            ai_reasons=x["ai_reasons"]
        )
        for x in final_selection
    ]

    return results, prefs, loc
