import pytest
from unittest.mock import AsyncMock, patch
from app.services.scoring import calculate_suitability_score, ProfileData, ListingData

@pytest.mark.asyncio
async def test_calculate_suitability_score():
    profile = ProfileData(budget=15000.0, max_distance_km=10.0, amenities=["WiFi"])
    listing = ListingData(price=14000.0, distance_km=5.0, amenities=["WiFi", "AC"], review_score=8.5, safety_score=9.0)
    
    with patch("app.services.scoring.llm_client.call_llm", new_callable=AsyncMock) as mock_llm:
        mock_llm.return_value = "Great fit based on budget and distance."
        
        result = await calculate_suitability_score(profile, listing)
        
        assert result.score > 80.0
        assert result.breakdown["budget"] == 100.0
        assert result.breakdown["distance"] == 100.0
        assert result.breakdown["amenities"] == 100.0
        assert result.explanation == "Great fit based on budget and distance."

@pytest.mark.asyncio
async def test_recompute_score():
    profile = ProfileData(budget=15000.0, max_distance_km=10.0, amenities=["WiFi"])
    listing = ListingData(price=16000.0, distance_km=12.0, amenities=[], review_score=8.5, safety_score=9.0)
    
    result = await calculate_suitability_score(profile, listing, use_llm=False)
    assert result.explanation == "Fast recompute triggered; explanation omitted."
    assert result.breakdown["budget"] < 100.0
    assert result.breakdown["distance"] < 100.0
    assert result.breakdown["amenities"] == 0.0
