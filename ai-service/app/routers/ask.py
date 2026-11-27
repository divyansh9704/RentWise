import time
from fastapi import APIRouter
from ..models.schemas import AskRequest, AskResponse
from ..services.retrieval import retrieve_grounded_listings
from ..services.llm import generate_concierge_response

router = APIRouter()


@router.post("/ask", response_model=AskResponse)
def ask(request: AskRequest) -> AskResponse:
    """Synchronous endpoint: retrieval (psycopg2) and the LLM client are blocking,
    so FastAPI runs this handler in its threadpool instead of the event loop."""
    start = time.perf_counter()

    # 1. Retrieve grounded, real Indian listings matching intent & criteria
    listings, prefs, location = retrieve_grounded_listings(
        query=request.query,
        top_k=request.top_k,
        conversation_history=request.conversation_history,
        saved_listing_ids=request.saved_listing_ids,
        active_destination=request.active_destination,
        comparison_listing_ids=request.comparison_listing_ids,
        recommendation_mode=request.recommendation_mode or "flexible"
    )

    # 2. Generate conversational, empathetic AI concierge answer with follow-up suggestions
    answer, followups = generate_concierge_response(
        query=request.query,
        listings=listings,
        prefs=prefs,
        location=location,
        conversation_history=request.conversation_history,
        user_priorities=request.user_priorities,
        rental_dna=request.rental_dna,
        recommendation_mode=request.recommendation_mode or "flexible"
    )

    elapsed_ms = (time.perf_counter() - start) * 1000
    return AskResponse(
        answer=answer,
        listings=listings,
        query_time_ms=round(elapsed_ms, 1),
        suggested_followups=followups
    )
