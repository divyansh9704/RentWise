# RENTIQ Demo Scripts

Here are some sample flows to demonstrate the RENTIQ platform:

## Flow 1: New Student Registration & Preferences
1. **Sign Up:** Navigate to /signup, create an account (e.g., student@example.com).
2. **Preferences Onboarding:** You will be immediately redirected to the Preferences setup. 
3. **Fill Profile:** Set a budget of ₹15,000, choose your college (e.g., COEP), set max distance to 5 km, and select required amenities like "Wi-Fi" and "AC".
4. **View Dashboard:** See the Map and the auto-sorted list of nearby PGs and flats that match your profile.

## Flow 2: Evaluating a PG (True Cost & Simulator)
1. **Select a Property:** From the dashboard, click on a PG listing in Shivajinagar.
2. **True Cost Breakdown:** Observe the True Cost card which automatically calculates rent + electricity + food + commute (based on your transport mode to your college).
3. **What-If Simulator:** Use the sliders to adjust your budget, commute tolerance, or amenities, and watch the "Suitability Score" recompute instantly on the client side without needing a backend trip.

## Flow 3: AI Assistant & Reviews
1. **AI Q&A:** Open the AI sidebar and ask "Which PGs have laundry and are close to COEP?"
2. **LLM Synthesis:** The RAG pipeline will fetch listings and summarize the best options naturally.
3. **Review Summaries:** On a listing detail page, check the "AI Review Summary" which aggregates all student reviews into a concise pro/con list.

## Flow 4: Map Exploration
1. **Interactive Map:** On the main dashboard, browse pins. Notice that pins are colored by how well they match your suitability score (Green for >80%, Yellow for 50-80%, Red for <50%).
