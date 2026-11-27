import pytest
from unittest.mock import patch
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.models.schemas import ListingResult


MOCK_LISTINGS = [
    ListingResult(
        id=1,
        title="Cozy Single Room in Sector 62",
        neighbourhood="Sector 62",
        price=12000.0,
        room_type="single",
        distance_km=3.2,
        true_cost=16500.0,
    ),
    ListingResult(
        id=2,
        title="Spacious Double Sharing near JIIT",
        neighbourhood="Sector 62",
        price=15000.0,
        room_type="double",
        distance_km=4.1,
        true_cost=19800.0,
    ),
]


@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_ask_returns_answer():
    with patch(
        "app.routers.ask.retrieve_grounded_listings",
        return_value=(MOCK_LISTINGS, {"budget": 15000}, {"name": "Noida"}),
    ), patch(
        "app.routers.ask.generate_concierge_response",
        return_value=("Here are verified rentals in Noida.", ["Compare the top two"]),
    ):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            response = await client.post(
                "/ask", json={"query": "single room in Noida under 15k", "top_k": 5}
            )

    assert response.status_code == 200
    data = response.json()
    assert data["answer"] == "Here are verified rentals in Noida."
    assert len(data["listings"]) == 2
    assert data["suggested_followups"] == ["Compare the top two"]
    assert "query_time_ms" in data


@pytest.mark.asyncio
async def test_ask_rejects_empty_query():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post("/ask", json={"query": "", "top_k": 5})
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_ask_passes_top_k_and_mode():
    with patch(
        "app.routers.ask.retrieve_grounded_listings",
        return_value=(MOCK_LISTINGS[:1], {}, None),
    ) as mock_retrieve, patch(
        "app.routers.ask.generate_concierge_response",
        return_value=("One match found.", []),
    ):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
            await client.post(
                "/ask",
                json={"query": "studio apartments", "top_k": 3, "recommendation_mode": "strict"},
            )

    assert mock_retrieve.call_args.kwargs["top_k"] == 3
    assert mock_retrieve.call_args.kwargs["recommendation_mode"] == "strict"
