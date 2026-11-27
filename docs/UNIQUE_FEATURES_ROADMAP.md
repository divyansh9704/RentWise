# RentWise / HomeBase — Unique Feature Roadmap
**Status:** Proposal only. Nothing in this document is implemented.
**Date:** 2026-11-08

These ideas are chosen to compound what RentWise already has: verified partner listings, a True Cost engine, multi-modal commute math, Pareto-TOPSIS ranking, Rental DNA, a what-if simulator, and an LLM concierge. Each section states the idea, why it is differentiated, the existing surfaces it builds on, effort, and risk.

---

## Tier 1 — Highest leverage (build next)

### 1. "True Cost Lock" — contract-to-reality verification
**Idea:** After a tenant moves in, let them confirm the first month's actual spend (rent, electricity, food, internet, commute). RentWise then shows a per-property *prediction accuracy* badge and recalibrates city-level cost models.
**Why unique:** every portal predicts cost; almost none closes the loop with real post-move data. Accuracy becomes a defensible data moat.
**Builds on:** True Cost fields (`electricity_avg`, `food_avg`, `internet_avg`), verified listings, reviews.
**Effort:** Medium-high (new ledger table, verification UX, scoring job).
**Risk:** self-reported data bias; mitigate with receipt OCR and anomaly detection.

### 2. Commute Reality Score (time-of-day digital twin)
**Idea:** Replace single commute minutes with a rush-hour distribution (07:00–11:00, 17:00–21:00) and a "worst day" estimate per transport mode, available as a heatmap and isochrone overlay.
**Why unique:** most rental platforms show a static distance. A time-aware isochrone changes which neighborhoods are viable.
**Builds on:** `/maps/commute`, `calculate_commute_modes`, ORS integration, Leaflet map.
**Effort:** Medium (traffic model or cached ORS matrix + isochrones endpoint).
**Risk:** external API quotas; precompute and cache per hub.

### 3. Rent Negotiation Copilot with leverage scoring
**Idea:** For a chosen listing, generate a negotiation brief: comparable rents within 3 km, days-on-market proxy, vacancy signals, amenity gaps, and a suggested counter-offer range with a scripted message.
**Why unique:** turns the platform from discovery into a financial advocate for the renter.
**Builds on:** listing inventory, True Cost breakdown, TOPSIS similarity, LLM concierge.
**Effort:** Medium.
**Risk:** availability data is not first-party; label confidence explicitly.

### 4. Verified Listing Passport + digital handover
**Idea:** A signed, shareable listing passport: landlord/partner identity verification, inspection timestamp, photo geotags, deposit terms, and a move-in checklist with timestamped photos. On move-out, the same passport becomes an evidence trail for deposit disputes.
**Why unique:** deposit disputes are a major pain point and no mainstream rental app owns the evidence layer.
**Builds on:** partner org verification, listing review queue, image storage, AES field encryption.
**Effort:** High (media pipeline, signatures, storage).
**Risk:** sensitive identity data; requires retention policy and consent UX.

### 5. Scam & duplicate listing detector
**Idea:** Score every listing (partner and external) for duplicate images, recycled descriptions, suspicious price-to-locality deviation, and phone/identity reuse. Show a transparent "Trust Score" rather than a binary flag.
**Why unique:** combines embedding similarity with economic anomalies, explainable to users and admins.
**Builds on:** pgvector embeddings, partner verification, admin review queue.
**Effort:** Medium.
**Risk:** false positives; keep human review in the loop.

---

## Tier 2 — Strong differentiation

### 6. Roommate Compatibility Graph
**Idea:** Opt-in matching on sleep schedule, food preference, cleanliness, guest policy, and budget, with compatibility bands and suggested "balanced" pairs. Never expose raw answers.
**Builds on:** Rental DNA, preferences store, chat.
**Effort:** Medium-high (social graph + privacy model).
**Risk:** safety and consent; needs strict visibility controls and reporting.

### 7. Lease Clause Explainer & Risk Score
**Idea:** Upload a lease PDF; OCR extracts deposit, lock-in, notice period, escalation, maintenance responsibilities; the app highlights unusual or one-sided clauses and explains them in plain language (English/Hindi).
**Builds on:** LLM service, document storage, encryption.
**Effort:** Medium.
**Risk:** legal-advice boundary; present as informational, not legal advice.

### 8. Rent Forecasting per Locality
**Idea:** A 3–12 month rent trend and confidence band per locality, derived from listing snapshots (dbt already builds `fact_listing_snapshot`), feeding "rent now vs wait" guidance.
**Builds on:** dbt snapshots, analytics warehouse, Prefect orchestration.
**Effort:** Medium (needs history accumulation).
**Risk:** sparse history; show confidence intervals and suppress forecasts below a data threshold.

### 9. Hinglish/Hindi Voice Concierge
**Idea:** Push-to-talk in the copilot with Hinglish ASR and spoken responses, optimized for mobile users who prefer voice over typing.
**Builds on:** existing `/ask` concierge and follow-up structure.
**Effort:** Medium-high (ASR/TTS providers, streaming).
**Risk:** accent accuracy; fall back to text transcript for confirmation.

### 10. Smart Alert Engine
**Idea:** User-defined watchers: price drop, new listing inside a commute isochrone, safety rating change, availability change. Digest via email/WhatsApp, not notification spam.
**Builds on:** listing queries, maps, user preferences, existing notifications table.
**Effort:** Medium.
**Risk:** alert fatigue; rank and cap alerts.

### 11. "What If I Move?" life-event simulator
**Idea:** Extend the current simulator beyond rent: salary change, hybrid-office days, buying a two-wheeler, adding a roommate, or a 15-minute commute reduction — with monthly cash-flow resilience and breakeven horizons.
**Builds on:** What-If Simulator, Financial Resilience tests, True Cost.
**Effort:** Low-medium (mostly client-side + scoring endpoint).
**Risk:** over-promising precision; label assumptions clearly.

### 12. Accessibility & Safety Score 2.0
**Idea:** Combine street-level safety signals (lighting, police/health proximity, reported incidents where available) with accessibility (step-free access, lift, ramp, hospital distance) into two explainable sub-scores.
**Builds on:** POI discovery (`/maps/nearby`), safety score field.
**Effort:** Medium.
**Risk:** data availability and fairness; avoid redlining — publish methodology.

---

## Tier 3 — Ecosystem & B2B expansion

### 13. University / Employer relocation portals
**Idea:** White-labeled landing pages where a university or company configures a commute anchor and budget bands; students/employees get a curated shortlist and aggregate (anonymized) insights for HR.
**Builds on:** partner orgs, RBAC, AI match.
**Effort:** Medium.
**Risk:** tenant privacy; aggregate-only reporting.

### 14. Partner Revenue & Vacancy Intelligence
**Idea:** A partner dashboard add-on: occupancy trends, enquiry-to-visit conversion, price positioning vs nearby listings, and "recommended rent" bands.
**Builds on:** partner dashboard, enquiries/visits, listing inventory.
**Effort:** Medium.
**Risk:** small-sample noise; require minimum listing counts.

### 15. Deposit escrow / milestone payments (partnership)
**Idea:** Integrate a regulated escrow or UPI autopay partner so deposits and broker fees are milestone-released (inspection → move-in → 30 days).
**Builds on:** verified listings, digital passport.
**Effort:** High (compliance, banking partner).
**Risk:** regulatory scope; do not hold funds directly.

### 16. Co-broking marketplace
**Idea:** Allow verified partners to co-list inventory and split commissions, with audit trails and conflict detection (same unit listed by two partners at different prices).
**Builds on:** partner memberships, RBAC, audit logs.
**Effort:** High.
**Risk:** inventory duplication; enforce external ID uniqueness per unit.

### 17. "Rental Credit" readiness profile
**Idea:** Opt-in tenant profile with verified employment/student status, past rent payment attestations, and guarantor info, shareable per application to reduce friction and deposit demands.
**Builds on:** profile/auth, encryption, partner workflows.
**Effort:** High.
**Risk:** highly sensitive data; consent, deletion, and access logging are mandatory.

### 18. Move-in services marketplace
**Idea:** Curated packers, cleaners, internet installation, and furniture rental with True Cost integration ("your first month including setup").
**Builds on:** True Cost, locality data, partner verification.
**Effort:** Medium.
**Risk:** supplier quality; needs ratings and SLAs.

---

## Tier 4 — Research / experimental

### 19. Listing photo quality & truthfulness scoring
Score images for blur, staging vs reality cues, and duplicate reuse; auto-request better photos from partners.

### 20. Neighborhood "vibe" multimodal guide
Short vertical videos/audio walks indexed by locality and time of day, generated from verified partner media and moderated creator contributions.

### 21. Support-ticket escalation prediction
Use ticket text and user history to predict SLA breach risk and auto-route to operations before escalation.

### 22. Rent-buy breakeven calculator with local price indices
Extend the analytics "Rent vs Buy" page into a user-facing, assumption-transparent breakeven tool.

### 23. API for proptech integrations
Expose read-only listing/True Cost/commute APIs with API keys and rate limits so external tools can embed RentWise scores.

### 24. Offline-first listing shortlist (PWA)
Cache shortlisted listings, maps, and cost breakdowns for low-connectivity use during site visits.

---

## Prioritization matrix

| Idea | User impact | Differentiation | Effort | Data readiness | Priority |
|---|---|---|---|---|---|
| True Cost Lock | High | Very high | High | Medium | **P0** |
| Commute Reality Score | High | High | Medium | High | **P0** |
| Negotiation Copilot | High | Very high | Medium | High | **P0** |
| Scam/duplicate detector | High | High | Medium | High | **P1** |
| Lease Explainer | High | High | Medium | Medium | **P1** |
| Smart Alerts | Medium | Medium | Medium | High | **P1** |
| What-If life events | Medium | Medium | Low | High | **P1** |
| Roommate graph | High | High | High | Low | P2 |
| Verified passport | Very high | Very high | High | Medium | P2 |
| Rent forecasting | Medium | High | Medium | Low (needs history) | P2 |
| Voice concierge | Medium | Medium | High | High | P2 |
| B2B portals | Medium | Medium | Medium | High | P2 |
| Escrow/credit | Very high | High | Very high | Low | P3 |

---

## Suggested 90-day sequence

1. **Weeks 1–3:** Commute Reality Score (cache-first), What-If life events.
2. **Weeks 4–6:** Negotiation Copilot, Smart Alerts.
3. **Weeks 7–9:** Scam/duplicate detector with admin review.
4. **Weeks 10–13:** Lease Explainer + True Cost Lock pilot with 1–2 partners.

Each item should ship behind a feature flag, with an explainability panel (inputs, assumptions, confidence) to preserve RentWise's "grounded, no hallucination" positioning.
