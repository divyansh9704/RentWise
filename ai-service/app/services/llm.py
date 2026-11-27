import logging
from typing import List, Optional, Dict, Any, Tuple
import openai
from ..config import settings
from ..models.schemas import ListingResult, ChatMessage

logger = logging.getLogger(__name__)


def generate_concierge_response(
    query: str,
    listings: List[ListingResult],
    prefs: Dict[str, Any],
    location: Optional[Dict[str, Any]],
    conversation_history: Optional[List[ChatMessage]] = None,
    user_priorities: Optional[Dict[str, Any]] = None,
    rental_dna: Optional[str] = None,
    recommendation_mode: str = "flexible"
) -> Tuple[str, List[str]]:
    """
    Generates a personalized, conversational rental concierge response using OpenRouter LLM.
    Ensures answers are grounded in real RentWise data and never hallucinates non-existent listings.
    """
    # 1. Check for completely unrelated queries
    if prefs.get("is_unrelated_intent"):
        return (
            "I'm your **RentWise AI Rental Concierge**, dedicated to helping you discover verified homes, "
            "evaluate commute times, and uncover your **True Cost of Living** across Indian cities. "
            "Tell me where you study or work, your budget, or your room preferences, and I'll find the best options for you!",
            [
                "Find PGs near Jaypee College Noida",
                "Show homes near Hinjewadi Pune under ₹15,000",
                "Which properties have the lowest True Cost?"
            ]
        )

    # 2. Check if no listings matched
    if not listings:
        loc_name = location["name"] if location else "that location"
        relaxation = prefs.get("relaxation_suggestion")
        
        msg = f"I couldn't find any verified RentWise properties in **{loc_name}** meeting all your criteria right now.\n\n"
        if relaxation:
            msg += f"💡 **Smallest Suggested Relaxation**: {relaxation}\n\n"
        else:
            msg += "RentWise currently has verified student and tech coliving spaces in **Noida, Pune, Bengaluru, Mumbai, Gurgaon, Hyderabad, and Delhi**.\n\n"
        msg += "Would you like me to expand the commute radius or look at nearby budget-friendly localities?"
        
        return (
            msg,
            [
                "Expand commute radius by 5 km",
                "Show student PGs in Noida",
                "Show affordable rooms in Pune"
            ]
        )

    # 3. Format grounded real properties for LLM context
    property_snippets = []
    for i, l in enumerate(listings, 1):
        food_status = "Included in rent (3 meals daily)" if l.food_included else f"Not included (est. ₹{l.food_avg:,.0f}/mo extra)"
        net_status = "High-speed Wi-Fi included" if l.internet_included else "Wi-Fi extra"
        dist_info = f"{l.distance_km:.1f} km from {location['name']}" if (location and l.distance_km is not None) else "Nearby area"
        amenities_str = ", ".join(l.amenities[:4]) if l.amenities else "Basic furnishings"

        snippet = (
            f"{i}. **{l.title}** (ID: {l.id}, Locality: {l.neighbourhood or 'City'})\n"
            f"   - Monthly Rent: ₹{l.price:,.0f}/month\n"
            f"   - Estimated True Cost: ₹{l.true_cost:,.0f}/month (Rent + Meals + Daily Commute + Power & Net)\n"
            f"   - Distance: {dist_info}\n"
            f"   - Room Configuration: {l.room_type.capitalize() if l.room_type else 'Coliving'}\n"
            f"   - Food/Mess: {food_status}\n"
            f"   - Internet: {net_status}\n"
            f"   - Amenities: {amenities_str}\n"
            f"   - Safety Rating: {l.safety_score:.1f}/5.0"
        )
        property_snippets.append(snippet)

    context_block = "\n\n".join(property_snippets)

    # 4. Contextual Instructions
    system_prompt = (
        "You are the RentWise AI Copilot — an expert, personalized AI Rental Concierge for tech professionals and students in India.\n"
        "Your mission is to guide users to the right living decision using the REAL RentWise property data provided below.\n\n"
        "CRITICAL RULES:\n"
        "1. STRICT GROUNDING: You MUST cite only the real properties provided in the context below. NEVER invent or hallucinate property names, prices, costs, distances, safety scores, or financial figures.\n"
        "2. DIFFERENTIATION: You are a warm, conversational advisor — NOT a mechanical match engine. Do NOT output match percentages like 'PG A: 92% match'. Speak naturally and helpfully.\n"
        "3. TRUE COST OF LIVING: Always highlight the distinction between 'Sticker Rent' and 'True Cost of Living' (Rent + Food + Commute + Utilities). Explain why a place with food included or shorter transit saves money overall.\n"
        "4. FINANCIAL INTEGRITY & RESILIENCE: Never invent hypothetical interest rates, hidden fees, or arbitrary financial formulas. When discussing financial resilience, stress testing, or sustainability, strictly refer to the verified monthly breakdown (Rent, Food, Commute, Electricity, Internet) provided in context.\n"
        "5. EPISTEMIC SEPARATION:\n"
        "   - Grounded facts from database: State verified rent, distance, safety score, and included amenities directly as verified facts.\n"
        "   - AI advice/analysis: State trade-offs, estimated monthly savings, and recommendations clearly as RentWise analysis.\n"
        "   - Locality context: Clarify neighborhood vibe or transit norms as general guidance.\n"
        "   - If a specific detail (like exact gate rules or deposit period) is NOT in the database, explicitly state uncertainty instead of guessing.\n"
        "6. ACTIONABLE GUIDANCE: Conclude naturally by offering to compare properties, analyze financial resilience, book a visit, or refine the search.\n"
        "7. KEEP IT CONCISE: Use clean markdown, bolding, and bullet points. Avoid walls of text. Avoid repeating 'As an AI'."
    )

    history_context = ""
    if conversation_history:
        recent = conversation_history[-3:]
        history_context = "Recent conversation context:\n" + "\n".join(f"{m.role.capitalize()}: {m.content}" for m in recent) + "\n\n"

    dna_context = ""
    if rental_dna:
        dna_context = f"User's Stated Rental DNA & Priorities: {rental_dna}\nAlign your explanation directly to these stated priorities.\n\n"

    mode_context = ""
    if recommendation_mode == "strict":
        mode_context = (
            "RECOMMENDATION MODE: STRICT FILTERS.\n"
            "- The user selected STRICT FILTERS. Focus only on properties strictly satisfying all hard constraints.\n"
            "- If few or no properties match, explain specifically what constraint (e.g. strict budget, exact radius, food inclusion) limits the results.\n\n"
        )
    else:
        mode_context = (
            "RECOMMENDATION MODE: FLEXIBLE RECOMMENDATIONS (Default).\n"
            "- Preferences act as priorities rather than absolute exclusions.\n"
            "- Strong near-matches are eligible if they offer strong overall value (e.g., lower True Cost or closer commute).\n"
            "- If recommending a near-match, transparently explain the trade-off (e.g. slightly above target budget, but saves on transit/food).\n\n"
        )

    user_prompt = (
        f"{history_context}"
        f"{dna_context}"
        f"{mode_context}"
        f"User Query: \"{query}\"\n\n"
        f"Real Grounded RentWise Properties:\n{context_block}\n\n"
        "Please provide a helpful, natural response recommending the best option(s) and explaining why based on True Cost, commute, and stated preferences."
    )

    # 5. Call OpenRouter LLM (STRICTLY ZERO-COST FREE MODELS ONLY)
    if settings.openrouter_api_key:
        models_to_try = [
            settings.openrouter_free_model,        # "openrouter/free" ($0/token auto-routing)
            "dots-studio/dots-3-note-preview:free", # $0/token verified free model
            "google/gemma-4-26b-a4b-it:free",      # $0/token verified free model
            settings.openrouter_fallback_model,    # configured free fallback
        ]
        client = openai.OpenAI(
            base_url=settings.openrouter_base_url,
            api_key=settings.openrouter_api_key,
            timeout=12.0
        )

        for model in models_to_try:
            try:
                response = client.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    max_tokens=650,
                    temperature=0.3
                )
                if response.choices and response.choices[0].message and response.choices[0].message.content:
                    answer_text = response.choices[0].message.content.strip()
                    followups = [
                        "Which one has the lowest True Cost?",
                        "Compare the top two options",
                        "Show me options with food included"
                    ]
                    return answer_text, followups
            except Exception as e:
                logger.warning(f"OpenRouter free model {model} error: {e}")
                continue

    # 6. Fallback Concierge response if OpenRouter is unreachable
    top = listings[0]
    loc_mention = f" near {location['name']}" if location else ""
    answer_text = (
        f"I found {len(listings)} verified RentWise properties{loc_mention}.\n\n"
        f"The top recommendation is **{top.title}** in {top.neighbourhood or 'the area'}. "
        f"At **₹{top.price:,.0f}/month** sticker rent, its estimated True Cost of Living is **₹{top.true_cost:,.0f}/month** "
        f"when factoring in commute ({top.distance_km:.1f} km) and {'included meals' if top.food_included else 'meal expenses'}.\n\n"
        f"You can explore details or compare these options side-by-side below."
    )
    followups = [
        "Which option has the lowest True Cost?",
        "Compare the top two options",
        "Show cheaper alternatives"
    ]
    return answer_text, followups
