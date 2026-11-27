import pytest
from unittest.mock import AsyncMock, patch
from app.services.review_summarizer import summarize_reviews, ReviewSummary

@pytest.mark.asyncio
async def test_summarize_reviews():
    reviews = ["Great place but a bit noisy.", "Loved the AC and WiFi, didn't like the bed."]
    
    with patch("app.services.review_summarizer.llm_client.call_llm", new_callable=AsyncMock) as mock_llm:
        mock_llm.return_value = ReviewSummary(
            overall_summary="A decent place with good amenities but noisy.",
            pros=["AC", "WiFi"],
            cons=["Noisy", "Uncomfortable bed"]
        )
        
        result = await summarize_reviews(reviews)
        
        assert result.overall_summary != ""
        assert len(result.pros) == 2
        assert len(result.cons) == 2

@pytest.mark.asyncio
async def test_summarize_reviews_empty():
    result = await summarize_reviews([])
    assert result.overall_summary == "No reviews available."
