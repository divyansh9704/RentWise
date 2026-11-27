import pytest
from unittest.mock import AsyncMock, patch

from app.services.maps_client import (
    calculate_commute_modes,
    categorize_osm_feature,
    haversine_distance,
    reverse_geocode_coords,
    search_places,
)


def test_haversine_pune_to_mumbai():
    # Straight-line Pune -> Mumbai is roughly 120 km
    distance = haversine_distance(18.5204, 73.8567, 19.0760, 72.8777)
    assert 100.0 < distance < 150.0


def test_categorize_osm_feature():
    assert categorize_osm_feature("amenity", "university", "IIT Bombay") == ("PLACES", "university")
    assert categorize_osm_feature("place", "suburb", "Koramangala") == ("AREAS", "locality")
    assert categorize_osm_feature("railway", "station", "Metro Station") == ("LANDMARKS", "metro_station")


@pytest.mark.asyncio
async def test_search_places_blank_query():
    assert await search_places("   ") == []


@pytest.mark.asyncio
async def test_commute_modes_returns_all_modes():
    result = await calculate_commute_modes(18.5204, 73.8567, 19.0760, 72.8777)
    assert result.fallback_used is False
    assert result.distance_km > result.straight_distance_km
    assert len(result.modes) == 5
    modes = {m.mode for m in result.modes}
    assert modes == {"walk", "metro", "bike", "bicycle", "cab"}
    assert all(m.duration_min > 0 for m in result.modes)


@pytest.mark.asyncio
@patch("app.services.maps_client.httpx.AsyncClient.get", new_callable=AsyncMock)
async def test_reverse_geocode_falls_back(mock_get):
    mock_get.side_effect = Exception("network down")
    result = await reverse_geocode_coords(28.6139, 77.2090)
    assert result is not None
    assert result.name == "Detected Location"
    assert result.lat == 28.6139
    assert result.lng == 77.2090
