# RentWise (Homebase / RENTIQ): AI-Powered Rental Decision Platform
## Capstone Major Project — Comprehensive Viva Voce Preparation Guide

---

### Academic & Institutional Metadata
- **Institution**: Jaypee Institute of Information Technology (JIIT), Sector-62, Noida
- **Department**: Department of Computer Science & Engineering and Information Technology
- **Degree**: Bachelor of Technology in Computer Science & Engineering
- **Project Title**: RentWise: AI-Powered Rental Decision Platform (formerly Homebase / RENTIQ)
- **Student Authors**:
  - **Divyansh Sharma** (Enrollment No. 23103358)
  - **Shubhankar Kumar** (Enrollment No. 23103179)
  - **Divya Azad** (Enrollment No. 23103350)
- **Project Supervisor**: **Dr. Tribhuwan Tiwari**, Assistant Professor (Senior Grade), Department of CSE & IT
- **Academic Year**: 2025 – 2026
- **Turnitin Similarity Index**: **3.4%** (Well within institutional limit of 15.0%)
- **Automated Test Suite**: **74 automated test cases** across all tiers (100% pass rate)

---

## Table of Contents
1. [Executive Summary & Problem Statement](#1-executive-summary--problem-statement)
2. [3-Tier Distributed System Architecture & Tech Stack](#2-3-tier-distributed-system-architecture--tech-stack)
3. [Mathematical & Algorithmic Foundations](#3-mathematical--algorithmic-foundations)
4. [Competitive Differentiators Matrix](#4-competitive-differentiators-matrix)
5. [Portal-by-Portal Feature & Interactive Flow Breakdown](#5-portal-by-portal-feature--interactive-flow-breakdown)
   - 5.1 [Portal 1: Renter Portal (Discovery, Transparency & Advocacy)](#51-portal-1-renter-portal)
   - 5.2 [Portal 2: Support Specialist & Supervisor Command Portal](#52-portal-2-support-specialist--supervisor-command-portal)
   - 5.3 [Portal 3: Property Partner & Field Verifier Portal](#53-portal-3-property-partner--field-verifier-portal)
   - 5.4 [Portal 4: Enterprise Admin Control Center](#54-portal-4-enterprise-admin-control-center)
6. [Comprehensive Viva Defense Section (20+ Anticipated Questions & Examiner Speaking Points)](#6-comprehensive-viva-defense-section)
   - 6.1 [Architecture & Engineering Trade-Offs](#61-architecture--engineering-trade-offs)
   - 6.2 [Mathematical Models & Algorithmic Mechanics](#62-mathematical-models--algorithmic-mechanics)
   - 6.3 [Artificial Intelligence, RAG & Hallucination Defense](#63-artificial-intelligence-rag--hallucination-defense)
   - 6.4 [Security, Data Protection & Concurrency Controls](#64-security-data-protection--concurrency-controls)
   - 6.5 [Cloud Economics, Scalability & Engineering Roadmap](#65-cloud-economics-scalability--engineering-roadmap)

---

# 1. Executive Summary & Problem Statement

### 1.1 The Urban Rental Friction in India
- **Market Reality**: Over 38 million students and young professionals migrate annually to major Indian urban corridors (e.g., Delhi-NCR/Noida, Bengaluru, Pune, Hyderabad, Mumbai) in pursuit of higher education and tech employment.
- **Asymmetric Information**: Prospective tenants face fragmented, low-trust listing aggregators dominated by misleading broker advertisements, phantom properties, and clickbait pricing.
- **The "Nominal vs. True Cost" Trap**:
  - Legacy aggregators advertise only the **nominal headline rent** (the "sticker price").
  - In reality, nominal rent accounts for only **55% to 65%** of a tenant's actual monthly out-of-pocket cash drain.
  - Hidden recurrent commitments—such as commercial electricity tariffs (₹10–14/kWh with peak summer AC surcharges), daily meal subscriptions (tiffin services), mandatory broadband, high daily transit fares, and lost interest on exorbitant rental deposits (up to 10 months' rent in Bengaluru)—lead to severe post-move-in financial distress and lease defaults.
- **Predatory Deposit Practices**: Landlords frequently demand non-standard security deposits and arbitrarily withhold funds during move-out without itemized deduction invoices.
- **Sub-Optimal Trade-Off Decisions**: Tenants lack decision-support tools to evaluate whether paying ₹3,000 more for an apartment adjacent to a metro station actually saves money compared to a cheaper suburban flat that incurs high auto-rickshaw commute expenses.

### 1.2 The RentWise Core Value Proposition
- **Holistic True Cost of Living Engine**: Dynamically calculates and displays the comprehensive monthly recurring financial outlay before any lease is signed.
- **Multi-Criteria Algorithmic Decision Support**: Implements **Pareto-TOPSIS** ranking to eliminate dominated options and recommend listings that achieve the ideal mathematical compromise between budget, commute time, safety, and amenities.
- **Stochastic Financial Tail-Risk Modeling**: Executes a **10,000-iteration Monte Carlo simulation** in real time, stress-testing prospective rentals against utility inflation, food price spikes, emergency repairs, and deposit forfeiture risks.
- **Interactive Client-Side Simulation**: Features a reactive What-If Simulator running in browser memory with sub-5 millisecond recalculation speed, enabling instantaneous financial stress testing.
- **Grounded, Zero-Hallucination AI Copilot**: Provides conversational property search powered by Retrieval-Augmented Generation (RAG) with strict **Epistemic Separation** and atomic, real-time handoff to human support specialists.
- **End-to-End Governance Ecosystem**: Unifies four distinct role-based portals across Renters, Support Specialists, Verified Property Partners, and Platform Administrators, backed by DPDP Act 2023 compliant data encryption.

---

# 2. 3-Tier Distributed System Architecture & Tech Stack

RentWise is architected as a high-performance, polyglot 3-tier distributed system that cleanly separates client interaction, transactional persistence, and computational intelligence.

```
                      ┌──────────────────────────────────────────────────────────┐
                      │                       CLIENT TIER                        │
                      │  React 18.3.1 SPA + Vite 5.4.8 + Tailwind CSS 3.4.14     │
                      │  Zustand 5.0 State Stores + TanStack React Query 5.56    │
                      │  Leaflet 1.9.4 Geospatial Maps + Native WebSockets       │
                      └─────────────────────────────┬────────────────────────────┘
                                                    │
                                HTTP REST / WS      │      HTTP REST / AI
                                (Port 8080)         │      (Port 8000)
                                                    ▼
┌───────────────────────────────────────────────────┴───────────────────────────────────────────────────┐
│                                             BACKEND TIER                                              │
│  Spring Boot 3.3.4 + Java 21 (LTS)                                                                    │
│  ├── Spring Security 6.3 (Stateless JWT Filter Chain with JJWT 0.12.6)                                │
│  ├── Spring Data JPA / Hibernate 6.5 (Specification Criteria Queries & Optimistic Locking)            │
│  ├── Flyway 10 Database Migrations (19 Sequential Migration Scripts: V1 to V19)                       │
│  ├── Native Spring WebSocket Handler (Single-Use 256-bit Cryptographic Handshake Tickets)             │
│  ├── AES-256-GCM Field-Level PII Encryption (CryptoConfig via Spring Security delux encryptor)        │
│  └── Scheduled SLA Monitor (@Scheduled background task for 3-minute support queue escalation)        │
└─────────────────────────┬─────────────────────────────────────────────────┬───────────────────────────┘
                          │                                                 │
                          │ JDBC / HikariCP Pool                            │ Internal HTTP Proxy
                          ▼                                                 ▼
┌───────────────────────────────────────────┐     ┌─────────────────────────────────────────────────────┐
│               DATABASE TIER               │     │             AI / INTELLIGENCE TIER                  │
│  PostgreSQL 16 (Neon Serverless Cloud)    │◄────┤  FastAPI 0.115.0 + Python 3.12 (Uvicorn 0.30.6)     │
│  ├── 18 Relational & Audit Tables         │     │  ├── IntelligenceEngine (NumPy Vectorized MCDA)     │
│  ├── pgvector Vector Extension            │     │  ├── SentenceTransformers (all-MiniLM-L6-v2, 384d)  │
│  ├── JSONB Columns for Dynamic Amenities  │     │  ├── OpenRouter Multi-Model Zero-Cost Fallback      │
│  └── Immutable Platform Security Logs     │     │  └── OpenRouteService & OSRM Commute Graph Engine   │
└───────────────────────────────────────────┘     └─────────────────────────────────────────────────────┘
```

### 2.1 Frontend Client Tier
- **Framework & Build System**: **React 18.3.1** bundled with **Vite 5.4.8** and **TypeScript 5.6.3**, delivering instant Hot Module Replacement (HMR) and optimized ES module production bundles.
- **Styling Architecture**: **Tailwind CSS 3.4.14** with clean utility classes, custom design tokens, dark/light theme support, and responsive breakpoints (375px mobile, 768px tablet, 1024px desktop, 1440px wide).
- **State Management**:
  - `authStore.ts`: Persisted user session store tracking authenticated credentials, roles, and token expiration.
  - `comparisonStore.ts`: Manages up to 4 selected properties for side-by-side multi-attribute matrix evaluation.
  - `locationStore.ts`: Tracks user-selected target hubs, GPS coordinates, search radius (2–25 km), and transit mode preferences.
  - `observedPreferencesStore.ts`: Captures implicit user interaction events to compute dynamic weights.
  - `TanStack React Query 5.56.2`: Server-state synchronization, query caching, background refetching, and optimistic UI mutations.
- **Mapping & Geospatial Visualization**: **Leaflet 1.9.4** and **react-leaflet 4.2.1** rendering custom SVG map markers color-coded dynamically by composite suitability score (Green $\ge 80\%$, Yellow $60-79\%$, Red $<60\%$).
- **Icons & Micro-Interactions**: **Lucide React 1.35.0** (strictly zero raw emojis as icons) and **Framer Motion 13.1.1** for GPU-accelerated layout transitions.

### 2.2 Backend Application Tier
- **Core Platform**: **Spring Boot 3.3.4** running on modern **Java 21 (LTS)**, utilizing virtual threads capability, record types for DTOs, and pattern matching.
- **Security & RBAC**:
  - Stateless authentication using **JJWT 0.12.6** (HMAC-SHA256 tokens with configurable 24-hour TTL).
  - Custom `JwtAuthFilter` integrated into the `SecurityFilterChain`.
  - **Dynamic Session Invalidation**: Evaluates `roles_invalidated_before` timestamp on each request; if an administrator updates user roles, existing tokens issued prior to that timestamp are immediately rejected.
  - 8 distinct Role-Based Access Control (RBAC) authorities: `ROLE_RENTER`, `ROLE_PROPERTY_PARTNER`, `ROLE_PROPERTY_VERIFIER`, `ROLE_SUPPORT_AGENT`, `ROLE_SUPPORT_SUPERVISOR`, `ROLE_OPERATIONS`, `ROLE_ADMIN`, and `ROLE_SUPER_ADMIN`.
- **Persistence & Migration**:
  - **Spring Data JPA / Hibernate 6.5**: Employs JPA CriteriaBuilder specifications (`ListingSpec.java`) for dynamic multi-attribute filtering and database-level True Cost sorting.
  - **Flyway 10**: Executes **19 sequential database migration scripts** (`V1` through `V19`), ensuring idempotent, version-controlled schema evolution.
- **Real-Time WebSockets**:
  - Implemented via `RentWiseWebSocketHandler` over `/ws/connect`.
  - **Single-Use Ephemeral Ticketing**: Avoids passing raw JWT tokens in WebSocket query strings. Clients obtain a 256-bit cryptographically secure ticket (60-second TTL) via `POST /api/ws/ticket`, which is atomically consumed upon connection.
- **Data Protection & Encryption**:
  - Field-level encryption for sensitive partner tax IDs (PAN, GST) using **AES-256-GCM** with 128-bit authentication tags via `CryptoConfig.java`.
  - Passwords hashed using **BCrypt** with work factor 12.

### 2.3 AI & Decision Intelligence Tier
- **Framework**: **FastAPI 0.115.0** with **Python 3.12** and **Uvicorn 0.30.6**, providing high-concurrency asynchronous endpoints.
- **Core Mathematical Engine (`intelligence_engine.py`)**: 506 lines of pure NumPy-vectorized decision algorithms, executing Pareto-TOPSIS ranking, 10,000-iteration Monte Carlo financial simulations, adaptive preference learning, and modified Z-score anomaly detection.
- **Vector Embeddings & Semantic Search**:
  - **SentenceTransformers 3.3.1** utilizing the `all-MiniLM-L6-v2` model (384-dimensional dense embeddings).
  - PostgreSQL `pgvector 0.3.5` for cosine similarity nearest-neighbor retrieval.
- **LLM Orchestration & Zero-Cost Routing**:
  - Integrates with OpenRouter utilizing an automated fallback chain:
    `openrouter/free` $\rightarrow$ `dots-studio/dots-3-note-preview:free` $\rightarrow$ `google/gemma-4-26b-a4b-it:free`.
  - Deterministic rule-based concierge fallback (`llm.py`) ensures 100% platform uptime even if external APIs experience network outages.
- **Commute Graph Engine**: Calculates great-circle Haversine distances scaled by the empirical Delhi-NCR urban circuity detour factor ($K = 1.28$) across 5 distinct transit modes.

### 2.4 Workstation Bounding & Cloud Economics
- **Local Developer Footprint (8 GB RAM Compatibility)**:
  - JVM heap bounded to `-Xmx512m` via build arguments.
  - Serverless cloud database offloads local PostgreSQL daemon memory.
  - Combined idle RAM of running system (React Vite dev server + Spring Boot JVM + FastAPI Uvicorn) measures **under 1.8 GB**, allowing smooth execution on standard student laptops.
- **Production Monthly Cloud Bill of Materials (BOM)**:

| Infrastructure Component | Provider & Tier | Allocation / Capacity | Monthly Cost (USD) |
|---|---|---|---|
| **Relational Database** | Neon Serverless PostgreSQL | 0.5 Compute Units, 3 GB Storage, `pgvector` | **$0.00** (Free Tier) |
| **Backend API Service** | Render Web Service | Spring Boot 3.3.4 (512 MB RAM, 0.5 CPU) | **$7.00** |
| **AI Intelligence Service** | Render Web Service | FastAPI / Python 3.12 (512 MB RAM, 0.5 CPU) | **$7.00** |
| **Frontend SPA Hosting** | Render Static / Vercel Edge | Global CDN, Unlimited Bandwidth | **$0.00** (Free Tier) |
| **Generative LLM Inference** | OpenRouter AI Gateway | ~500k input / 100k output tokens | **$1.20** |
| **Geospatial & Commute API** | OpenStreetMap / ORS | Free Open-Source Community Tiers | **$0.00** |
| **TOTAL MONTHLY OPERATING COST** | — | **Supports up to 10,000 Monthly Active Sessions** | **$15.20 / month** (~₹1,260) |

---

# 3. Mathematical & Algorithmic Foundations

RentWise replaces subjective, ad-hoc rental decisions with rigorous mathematical and stochastic models. All formulas detailed below align directly with Chapter 3 of the official project report.

---

### 3.1 True Cost of Living Model (Equation 3.1)
- **Plain English Concept**: Advertised rent is merely the tip of the financial iceberg. The True Cost of Living models every compulsory, non-discretionary monthly cash drain associated with occupying a specific property, transforming disparate bills into a single comparable figure.
- **Mathematical Formulation**:
$$\text{TrueCost}(L) = R_L + E_L + F_L + I_L + C(d_L, m) + \text{DepCost}(L)$$
- **Parameter Definitions**:
  - $R_L$: Advertised nominal headline rent for listing $L$ (₹/month).
  - $E_L$: Estimated monthly electricity tariff, incorporating seasonal air conditioning surcharges and commercial unit slab rates (typically ₹1,000–₹2,500/month).
  - $F_L$: Monthly meal and grocery expenditure. If meals are included in a PG package ($F_{\text{included}} = \text{True}$), $F_L = 0$; otherwise, defaults to local average tiffin subscription (₹3,500–₹5,000/month).
  - $I_L$: High-speed broadband Wi-Fi expense ($I_L = 0$ if bundled, else ₹600–₹1,000/month).
  - $C(d_L, m)$: Commute cost computed over 44 monthly one-way transit trips (22 working days $\times$ 2 trips/day) for distance $d_L$ and transit mode $m$.
  - $\text{DepCost}(L)$: **Deposit Opportunity Cost**, representing the risk-free interest foregone by locking capital into a non-interest-bearing security deposit:
$$\text{DepCost}(L) = \frac{\text{Deposit}_L \times r_{\text{risk-free}}}{12} = \frac{\text{Deposit}_L \times 0.065}{12}$$
*(Assuming a conservative annual return of $6.5\%$ on Indian sovereign fixed deposits).*

---

### 3.2 Commute Haversine Distance with Urban Detour Factor (Equations 3.2 – 3.5, 3.28 – 3.29)
- **Plain English Concept**: Aerial "straight-line" distance fails in Indian cities due to dead ends, winding residential colonies, railway crossings, and elevated flyovers. RentWise applies an empirically calibrated **Urban Circuity Detour Factor ($K = 1.28$)** to transform spherical coordinates into realistic road network kilometers.
- **Mathematical Formulation**:
  1. *Great-Circle Haversine Distance*:
$$a = \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)$$
$$d_{\text{aerial}} = 2 \cdot R \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)$$
where $R = 6,371\text{ km}$ (mean radius of Earth), $\phi$ is latitude in radians, and $\lambda$ is longitude in radians.
  2. *Road Network Transformation*:
$$d_{\text{road}} = K \cdot d_{\text{aerial}} = 1.28 \cdot d_{\text{aerial}}$$
- **Multi-Modal Transit Parameters (44 Trips / Month)**:

| Mode ($m$) | Average Speed | Base Fare | Running Cost | Travel Time Formula ($T_m$) | Monthly Cost Formula ($C_m$) | Carbon Footprint |
|---|---|---|---|---|---|---|
| **Metro** | $32\text{ km/h}$ | ₹10.00 | ₹2.50 / km | $8\text{ min} + (d_{\text{road}} / 32) \times 60$ | $44 \times (10 + 2.50 \cdot d_{\text{road}})$ | $18\text{ g CO}_2\text{/p-km}$ |
| **Bus** | $16\text{ km/h}$ | ₹10.00 | ₹1.20 / km | $12\text{ min} + (d_{\text{road}} / 16) \times 60$ | $44 \times (10 + 1.20 \cdot d_{\text{road}})$ | $42\text{ g CO}_2\text{/p-km}$ |
| **Two-Wheeler** | $26\text{ km/h}$ | ₹0.00 | ₹3.80 / km | $5\text{ min} + (d_{\text{road}} / 26) \times 60$ | $44 \times (3.80 \cdot d_{\text{road}})$ | $58\text{ g CO}_2\text{/p-km}$ |
| **Shared Auto** | $20\text{ km/h}$ | ₹25.00 | ₹15.00 / km | $5\text{ min} + (d_{\text{road}} / 20) \times 60$ | $44 \times (25 + 15.0 \cdot d_{\text{road}})$ | $75\text{ g CO}_2\text{/p-km}$ |
| **App Cab** | $22\text{ km/h}$ | ₹50.00 | ₹20.00 / km | $5\text{ min} + (d_{\text{road}} / 22) \times 60$ | $44 \times (50 + 20.0 \cdot d_{\text{road}})$ | $145\text{ g CO}_2\text{/p-km}$ |

---

### 3.3 Seven-Factor Additive Suitability Scoring (Equations 3.6 – 3.7)
- **Plain English Concept**: Evaluates how well a specific listing matches a tenant's multidimensional lifestyle and budget preferences on a standardized 0 to 100 scale.
- **Mathematical Formulation**:
$$\text{Score}(L) = \sum_{i=1}^{7} w_i \cdot S_i(L) \quad \text{subject to} \quad \sum_{i=1}^{7} w_i = 1.0, \quad S_i(L) \in [0, 100]$$
- **Default Dimension Weights & Scoring Functions**:
  1. **Budget Affordability ($w_1 = 0.25$)**: Piecewise scoring function with a 30% overage tolerance band. Awards 100% when True Cost is within budget, scaling linearly down to 0% as True Cost approaches a 30% overage ceiling ($1.30 \times \text{Budget}$):
$$S_1(L) = \begin{cases} 100.0 & \text{if } \text{TrueCost}(L) \le \text{Budget} \\ \max\left(0.0, \; 100.0 \cdot \left[1 - \frac{\text{TrueCost}(L) - \text{Budget}}{0.30 \cdot \text{Budget}}\right]\right) & \text{if } \text{TrueCost}(L) > \text{Budget} \end{cases}$$
  2. **Commute Proximity ($w_2 = 0.20$)**: Evaluates commute time tolerance ($T_{\text{max}}$):
$$S_2(L) = \max\left(0, 100 \times \left(1 - \frac{T_m(L)}{T_{\text{max}}}\right)\right)$$
  3. **Amenity Overlap ($w_3 = 0.18$)**: **Jaccard Similarity Index** comparing tenant desired amenities ($A_{\text{user}}$) against listing verified amenities ($A_{\text{listing}}$):
$$S_3(L) = \frac{|A_{\text{user}} \cap A_{\text{listing}}|}{|A_{\text{user}} \cup A_{\text{listing}}|} \times 100$$
  4. **Dietary & Meal Match ($w_4 = 0.12$)**: Exact matching of food preferences (Veg, Jain, Non-Veg, Bundled Mess).
  5. **Room Architecture ($w_5 = 0.10$)**: Matching privacy preferences (Single Room, Shared PG, 1 BHK, Studio).
  6. **Safety & Security ($w_6 = 0.08$)**: Locality night lighting, CCTV, gated security rating (normalized from 1.0–5.0 to 0–100).
  7. **Connectivity & Lifestyle ($w_7 = 0.07$)**: Proximity to metro stations, grocery stores, and hospitals.

---

### 3.4 Pareto-TOPSIS Multi-Criteria Decision Analysis (Algorithm A, Equations 3.8 – 3.14)
- **Plain English Concept**: Simple weighted averages suffer from "rank reversal" and allow a very cheap property with zero safety to outscore a balanced one. RentWise employs **Technique for Order of Preference by Similarity to Ideal Solution (TOPSIS)** combined with **Pareto non-dominated sorting** to identify listings geometrically closest to the mathematically best alternative and farthest from the worst.
- **Algorithmic Steps**:
  1. **Decision Matrix Construction**: $m$ candidate listings evaluated across $n=4$ core criteria: True Cost (Cost, MIN), Commute Time (Cost, MIN), Safety Score (Benefit, MAX), and Match Score (Benefit, MAX).
  2. **Pareto Dominance Pruning**: Alternative $A_k$ dominates $A_p$ if $A_k$ is strictly better than or equal to $A_p$ across all 4 criteria, and strictly better in at least one. Non-dominated options form the Pareto frontier (`is_pareto_optimal = True`).
  3. **Vector Normalization** (Equation 3.8): Converts criteria of different units into dimensionless ratios:
$$r_{ij} = \frac{x_{ij}}{\sqrt{\sum_{k=1}^{m} x_{kj}^2}} \quad \forall i \in \{1,\dots,m\}, \; j \in \{1,\dots,n\}$$
  4. **Weighted Normalized Matrix** (Equation 3.9):
$$v_{ij} = w_j \cdot r_{ij} \quad \text{where} \quad \sum_{j=1}^n w_j = 1.0$$
  5. **Determination of Ideal Solutions** (Equations 3.10 – 3.11):
  - **Positive Ideal Solution (PIS, $A^+$)**: Best values across the pool:
$$A^+ = \{v_1^+, v_2^+, \dots, v_n^+\} = \left\{\min_{i} v_{i1}, \min_{i} v_{i2}, \max_{i} v_{i3}, \max_{i} v_{i4}\right\}$$
  - **Negative Ideal Solution (NIS, $A^-$)**: Worst values across the pool:
$$A^- = \{v_1^-, v_2^-, \dots, v_n^-\} = \left\{\max_{i} v_{i1}, \max_{i} v_{i2}, \min_{i} v_{i3}, \min_{i} v_{i4}\right\}$$
  6. **Euclidean Separation Distances** (Equations 3.12 – 3.13):
$$D_i^+ = \sqrt{\sum_{j=1}^n (v_{ij} - v_j^+)^2}, \quad D_i^- = \sqrt{\sum_{j=1}^n (v_{ij} - v_j^-)^2}$$
  7. **Relative Closeness Coefficient** (Equation 3.14):
$$C_i = \frac{D_i^-}{D_i^+ + D_i^-} \quad \text{and} \quad \text{TOPSIS\_Score}_i = \text{round}(C_i \times 100, 2)$$
Listings are ranked descending by $C_i \in [0, 100]$. A score of 100 indicates an alternative perfectly coincident with the Positive Ideal Solution.

---

### 3.5 Monte Carlo 10,000-Iteration Stochastic Financial Risk Simulation (Algorithm B, Equations 3.15 – 3.21)
- **Plain English Concept**: Deterministic budgets assume life happens in smooth averages. In reality, power bills double during heatwaves, tiffin prices inflate, and plumbing fails. RentWise executes a **10,000-sample stochastic simulation** to expose the "tail risk" of financial distress.
- **Stochastic Component Formulations**:
  1. *Rent & Minor Repair Jitter*:
$$X_{\text{rent}} = R_L + \text{Bernoulli}(p=0.08) \cdot \text{Uniform}(500, 1500)$$
  2. *Summer / Heatwave Electricity Surge* (Log-Normal Distribution):
$$X_{\text{elec}} \sim \text{Lognormal}\left(\mu_E = \ln(E_L) - \frac{\sigma_E^2}{2}, \; \sigma_E = 0.28\right)$$
  3. *Food Inflation Shock* (Normal Distribution, clamped at ₹2,000 floor):
$$X_{\text{food}} \sim \max\left(2000, \; \mathcal{N}\left(\mu_F = F_L, \; \sigma_F = 0.18 \cdot F_L\right)\right)$$
  4. *Commute Fare Spike* (Normal Distribution, clamped at ₹500 floor):
$$X_{\text{commute}} \sim \max\left(500, \; \mathcal{N}\left(\mu_C = C_L, \; \sigma_C = 0.22 \cdot C_L\right)\right)$$
  5. *Unannounced Internet Maintenance*:
$$X_{\text{internet}} = I_L + \text{Bernoulli}(p=0.15) \cdot \text{Uniform}(200, 500)$$
  6. *Security Deposit Withholding / Haircut Risk* (Beta Distribution):
$$X_{\text{deposit\_risk}} = \text{Beta}(\alpha=2, \beta=6) \cdot \left(\frac{\text{Deposit}_L \times 0.15}{12}\right)$$
- **Aggregate Outlay & Statistical Distributions**:
$$X_{\text{total}}^{(k)} = X_{\text{rent}}^{(k)} + X_{\text{elec}}^{(k)} + X_{\text{food}}^{(k)} + X_{\text{commute}}^{(k)} + X_{\text{internet}}^{(k)} + X_{\text{deposit\_risk}}^{(k)}$$
- **Simulation Outputs**:
  - $P_{10}$: Optimistic scenario (10th percentile outlay).
  - $P_{50}$: Median expected monthly expense (50th percentile).
  - $P_{90}$: Severe stress ceiling (90th percentile expenditure).
  - **Budget Breach Probability**:
$$P_{\text{breach}} = \left(\frac{1}{N} \sum_{k=1}^{10000} \mathbb{I}\left(X_{\text{total}}^{(k)} > \text{Budget}_{\text{user}}\right)\right) \times 100\%$$
  - **Financial Resilience Score (Index 5.0 to 99.0)**:
$$\text{Resilience Index} = \max\left(5.0, \; \min\left(99.0, \; (100.0 - P_{\text{breach}}) \times 0.70 + \left(\frac{\text{Savings Buffer}}{\text{TrueCost}}\right) \times 30.0\right)\right)$$

---

### 3.6 Adaptive Rental DNA (Algorithm C, Equations 3.22 – 3.24)
- **Plain English Concept**: Users rarely state their true preferences in questionnaires. Rental DNA observes implicit behavior (saving listings, viewing photos, requesting visits) to refine the user's preference weights using **damped gradient updates**.
- **Mathematical Formulation**:
  1. *Implicit Action Multipliers*:
     - `SAVE` / `SHORTLIST`: $\Delta w = +2.5$
     - `VISIT_REQUEST`: $\Delta w = +4.0$
     - `LONG_DWELL (>45s)`: $\Delta w = +1.5$
     - `BOUNCE (<5s)`: $\Delta w = -0.5$
     - `DISMISS` / `HIDE`: $\Delta w = -1.8$
  2. *Damped Gradient Update with Bounded Projection*:
$$\mathbf{w}_{t+1} = \text{clip}\left(\gamma \cdot \mathbf{w}_t + (1 - \gamma) \cdot (\mathbf{w}_t + \nabla), \; \epsilon, \; 1 - \epsilon\right)$$
where damping factor $\gamma = 0.85$, minimum weight bound $\epsilon = 0.05$.
  3. *L1-Norm Re-normalization*:
$$\mathbf{w}_{t+1} = \frac{\mathbf{w}_{t+1}}{\sum_{j=1}^5 w_{t+1, j}}$$
*(Prevents runaway preference collapse while dynamically assigning personas: "Value Optimizer", "Transit Commuter", "Safety-First Scholar", "Lifestyle Seeker").*

---

### 3.7 Modified Z-Score Anomaly Detector with Zero-MAD Safeguard (Algorithm D, Equations 3.25 – 3.27)
- **Plain English Concept**: Protects renters from fraudulent price gouging and clickbait. Standard Z-scores assume Gaussian distributions and fail when extreme outliers skew the mean. RentWise uses Boris Iglewicz and David Hoaglin's **Modified Z-Score based on Median Absolute Deviation (MAD)**, reinforced by an engineering safeguard to prevent division-by-zero errors.
- **Mathematical Formulation**:
  1. *Median Absolute Deviation*:
$$\text{MAD} = \text{median}\left(\{|x_i - \text{median}(X)|\}_{i=1}^N\right)$$
  2. *Zero-MAD Engineering Safeguard* (Equation 3.26):
  In standardized suburban clusters where identical builder floors have identical rents, $\text{MAD} = 0$, triggering a fatal division-by-zero error. RentWise evaluates:
$$\text{MAD}_{\text{safe}} = \begin{cases} 
\text{MAD} & \text{if } \text{MAD} \ge 10^{-6} \\ 
\text{mean}\left(\{|x_i - \text{median}(X)|\}_{i=1}^N\right) & \text{if } \text{MAD} < 10^{-6} \text{ and } \text{MeanAD} \ge 10^{-6} \\ 
1.0 & \text{otherwise} 
\end{cases}$$
  3. *Modified Z-Score Formulation*:
$$M_i = 0.6745 \cdot \frac{x_i - \text{median}(X)}{\text{MAD}_{\text{safe}}}$$
  4. *Classification Rules*:
     - If $|M_i| > 3.5$: Classified as a **Pricing Outlier** (predatory rent spike or suspicious clickbait).
     - If $\text{Deposit}_L > 4.5 \times R_L$: Flagged as **Predatory Deposit Gouging**.
     - **Trust Score**:
$$\text{Trust} = \max\left(15.0, \; 100.0 - \min(40.0, |M_i| \times 10.0) - (20.0 \text{ if deposit anomaly})\right)$$

---

### 3.8 Grounded RAG Copilot with Epistemic Separation
- **Plain English Concept**: General LLMs (ChatGPT, Gemini) hallucinate non-existent properties, false rents, or dead phone numbers. RentWise enforces **Epistemic Separation**—a strict boundary separating immutable PostgreSQL facts from LLM reasoning.
- **System Guardrails**:
  - The LLM never queries raw text or unstructured web data; it receives only verified, structured relational rows returned by SQL bounding queries.
  - The system prompt forbids inventing contact numbers or rental terms.
  - If zero listings match a user's strict criteria, the copilot explicitly states zero matches and recommends the smallest parameter relaxation (e.g., expanding search radius by 2 km or budget by ₹1,500).

---

# 4. Competitive Differentiators Matrix

The following comprehensive 12-dimensional comparison matrix contrasts RentWise against major legacy incumbents in the Indian and international property technology markets (MagicBricks, 99acres, NoBroker, Stanza Living, and Zillow).

| Dimension | MagicBricks | 99acres | NoBroker | Stanza Living | Zillow (US) | **RentWise (Homebase / RENTIQ)** |
|---|---|---|---|---|---|---|
| **1. Primary Pricing Metric** | Advertised nominal sticker rent only | Advertised nominal sticker rent only | Advertised nominal sticker rent only | Bundled catalog package price | Monthly mortgage & sticker rent | **True Cost of Living (Eq 3.1)** itemizing rent, power, food, internet, transit & deposit opportunity cost |
| **2. Commute Routing Model** | Static locality tag; no distance calculation | Coarse locality name; no transit routing | External redirect link to Google Maps | Linear radial distance tag (km) | Commute time filter (primarily private cars) | **Multi-Modal Commute Engine (Eq 3.2-3.5)** with urban detour factor $K = 1.28$ across 5 transit modes |
| **3. Carbon Footprint Tracking** | Absent | Absent | Absent | Absent | Absent | **Monthly $\text{CO}_2$ Emissions** calculated per transit mode (44 trips/month) with eco-friendly transit incentives |
| **4. Multi-Criteria Ranking** | Relational SQL sorting (Price: Low to High) | Relational SQL sorting (Price: Low to High) | Relational sorting + sponsored boost | Fixed catalog ordering | Relational filters + proprietary Zestimate | **Pareto-TOPSIS MCDA (Alg A)** surfacing non-dominated options and Euclidean closeness to Ideal Solution |
| **5. Client-Side Simulation** | None (requires full server page reload) | None (requires full server page reload) | None | None | Basic mortgage slider widget | **In-Browser What-If Simulator** with sub-5ms reactive recomputations in TypeScript |
| **6. Stochastic Risk Modeling** | Absent | Absent | Absent | Absent | Absent | **10,000-Iteration Monte Carlo Simulation (Alg B)** modeling log-normal power surges and deposit haircuts |
| **7. Pricing Anomaly Detection** | Absent (high clickbait broker volume) | Absent (high clickbait broker volume) | Basic phone number verification | Closed proprietary inventory | Historical price drop chart | **Modified Z-Score Outlier Detector (Alg D)** with Zero-MAD safeguard against price & deposit gouging |
| **8. Review Intelligence** | Unstructured, unverified comment wall | Star ratings with raw text comments | User star ratings with unstructured text | Curated promotional marketing blurbs | Star ratings with raw text reviews | **Schema-Constrained LLM Extraction** providing verified structured JSON pros/cons |
| **9. Geospatial Visualization** | Static text pins on Google Maps | Clustered pins without suitability | Basic map view | Property cards without map overlay | Interactive polygon boundary maps | **Interactive Leaflet Map** with custom SVG pins color-coded by composite suitability (Green/Yellow/Red) |
| **10. Collegiate & Campus Hubs** | Absent (broad city zones only) | Absent (broad city zones only) | Coarse administrative locality tags | Campus-specific student lists | School district attendance boundaries | **60+ Pre-Configured Indian Tech & Collegiate Hubs** (e.g. JIIT Sector-62 Noida, Hinjewadi Pune) |
| **11. Conversational AI & Support** | Absent | Absent | Rule-based lead generation chatbot | WhatsApp support bot | Natural language search queries | **Grounded RAG Copilot** with Epistemic Separation and atomic real-time human support handoff |
| **12. Cryptographic Data Privacy** | Standard relational database columns | Standard relational database columns | Standard relational database columns | Proprietary internal database | Standard cloud encryption at rest | **AES-256-GCM Field-Level PII Encryption** for PAN/GST + BCrypt + Dynamic JWT Revocation (DPDP Act 2023) |

---

# 5. Portal-by-Portal Feature & Interactive Flow Breakdown

RentWise organizes platform operations into four purpose-built, role-authenticated portals.

---

### 5.1 Portal 1: Renter Portal
*Target Persona*: Students and young professionals seeking verified, transparent rental housing.

#### A. Search & Filter Bar (`SearchFilters.tsx`)
- **Location Search**: Autocomplete input resolving 60+ pre-seeded Indian tech corridors, colleges, and metro stations (`LocationAutocomplete.tsx`).
- **Search Radius Pills**: One-click distance filters: `[2km, 5km, 10km, 15km, 25km]`.
- **Max Monthly Rent Slider**: Interactive slider ranging from `₹5,000` to `₹40,000` (step `₹500`).
- **Room Category Selector**: Grid buttons for `All`, `Single Private Room`, `Shared Room / PG`, `1 BHK Apartment`, `2 BHK Apartment`, and `Studio Apartment`.
- **True Cost Multi-Attribute Toggles**: Checkbox for `Food / Mess Included` (highlighting `Saves ₹3,500 - ₹5,000/mo`).
- **Minimum Safety Score Slider**: Slider from `3.0` to `5.0` (step `0.1`).
- **Commute Mode Selector**: Pills for `Metro`, `Bus`, `Driving / Auto`.
- **Primary Buttons**:
  - `Reset Filters` (`<RotateCcw>` icon): Restores default search state.
  - `Apply Filters ({activeFilterCount})` (`<Sparkles>` icon): Triggers reactive query re-fetch.

#### B. Property Card & Interactive Grid (`ListingCard.tsx`, `ListingGrid.tsx`)
- **Suitability Badge**: Displays real-time `{matchScore}% Match` with emerald badge.
- **Dynamic Commute Pill**: Displays `{dynamicDistanceKm} km away` or `~15 min commute`.
- **True Cost Financial Box**:
  - Shows nominal rent side-by-side with bold **True Cost** (`₹XX,XXX/mo`).
  - Interactive accordion trigger (`<ChevronDown>`) opens itemized breakdown drawer:
    - *Base Rent*
    - *Electricity & Utilities* (+₹1,000 avg)
    - *Food & Meals* (✓ Included or +₹4,000 avg)
    - *Daily Commute Est.* (+₹ calculated transit fare)
    - *Total Monthly Drain*
- **Primary Interactive Controls**:
  - `Save Listing` button: Toggles heart icon; persists to user saved listings.
  - `+ Compare` button: Adds property to floating comparison drawer (up to 4 properties).
  - `View Details` button: Navigates to `/listings/:id`.

#### C. Listing Detail View (`ListingDetailPage.tsx`)
- **Media Gallery**: High-resolution image carousel with full-screen photo modal.
- **Itemized True Cost Card**: Comprehensive cost breakdown with interactive transit mode switcher.
- **Commute Route Visualizer**: Embedded Leaflet map rendering origin, destination, and road route.
- **Verified Partner Card**: Verified landlord identity, badge status, and contact options.
- **Primary Action Buttons**:
  - `Schedule Free Visit` button: Opens modal to select Preferred Date and Time Slot (`Morning`, `Afternoon`, `Evening`), calling `POST /api/visits`.
  - `Send Direct Enquiry` button: Opens modal specifying Move-in Date and custom message, calling `POST /api/enquiries`.
  - `Chat with Owner / Manager` button: Launches real-time 2-way live chat drawer.
  - `Run in What-If Simulator` button: Pre-loads property attributes into the simulator.

#### D. In-Browser What-If Simulator (`SimulatorPage.tsx`, `WhatIfSimulator.tsx`)
- **Performance**: Executes entirely in client browser memory using TypeScript (`resilienceCalculator.ts`), achieving sub-5ms recalculations.
- **Interactive Sliders**:
  - *Negotiated Monthly Rent*: 70% to 130% of base price (step ₹250).
  - *Simulated Commute Distance*: 0.5 km to 15.0 km (step 0.5 km).
  - *Transit Mode*: Walk (₹0), Metro, Bus, Two-Wheeler, Cab.
  - *User Financial Profile*: Monthly Take-Home Income (default ₹35,000), Monthly Savings Target (default ₹5,000), Liquid Emergency Buffer (default ₹50,000).
- **Stress-Testing Toggles**:
  - `rent_10`: Simulates 10% annual rent escalation upon contract renewal.
  - `utility_surge`: Simulates 30% peak summer AC power tariff increase.
  - `commute_surge`: Simulates fuel and public transit price hikes.
  - `food_inflation`: Simulates 15% inflation in tiffin and grocery costs.
- **Output Metrics & Visualizations**:
  - *Simulated True Cost*: Live monthly figure with variance indicator (`Save +₹X` or `+₹X more`).
  - *Affordability Ratio*: Percentage of monthly income consumed by living costs.
  - *Financial Resilience Score*: Composite 0–100 index (`STRONG`, `MODERATE`, `VULNERABLE`).
  - *Emergency Buffer Runway*: Number of months before savings buffer is exhausted.
  - *Break-Even Analysis*: Distance vs. rent trade-off chart.
  - *Counterfactual Sensitivity Analysis (Equations 3.30 – 3.32)*: Calculates exact rent negotiation reduction ($\Delta R^* = \text{TrueCost} - \text{Budget}$) or commute relocation distance needed to bring an unaffordable property into the renter's target financial safety zone.
  - *Action Button*: `Use in AI Match` (transfers simulated parameters to `/match`).

#### E. AI Match & Rental DNA Customizer (`AIMatchPage.tsx`)
- **Rental DNA Sliders**: Adjusts weights across Budget, Commute, Amenities, Food, Room, Safety, and Lifestyle.
- **Archetype Badge**: Displays dynamic persona (e.g., "Transit & Budget Strategist", "Safety-First Scholar").
- **Constraint Mode Toggle**: Switch between `Flexible` (soft penalty trade-offs) and `Strict` (hard constraint filters).

#### F. 4-Way Comparison Matrix (`ComparePage.tsx`)
- Side-by-side comparative table evaluating up to 4 shortlisted listings.
- Color-coded highlights identifying best-in-class attributes (lowest True Cost, shortest commute, highest safety rating).

#### G. RentWise Copilot Sidebar & Support Handoff (`RentWiseCopilot.tsx`)
- Floating conversational assistant powered by RAG and Epistemic Separation.
- Interactive property cards embedded directly inside chat messages.
- Prompt suggestion pills for instant discovery.
- **Atomic Human Handoff Button**: `<Headphones> Connect to Human Agent` creates a support ticket with status `WAITING_FOR_AGENT`, serializes the full chat transcript, and broadcasts a red alert to support staff over WebSockets.

---

### 5.2 Portal 2: Support Specialist & Supervisor Command Portal
*Target Persona*: Support Agents resolving tenant disputes and Supervisors managing operational escalations (`EmployeeDashboardPage.tsx`).

#### A. Support Specialist Queue & Live Workspace
- **Prominent RED Alert Banner**: Flashing banner triggered in real time upon WebSocket event `EVT_SUPPORT_TICKET_ALERT`, showing count of unassigned tickets.
- **Unassigned Support Queue**: Tabular feed of tickets showing Ticket Number (`TICK-2026-XXXX`), Renter Name, Subject, Priority (`URGENT`, `HIGH`, `MEDIUM`), and Queue Wait Time.
- **Atomic Ticket Claim Button**: `Claim Ticket` executes an atomic database Compare-And-Swap (CAS) update (`claimTicketAtomically` in `SupportTicketRepository.java`). Locks the ticket to the claiming agent and transitions status to `IN_PROGRESS`.
- **Two-Way Live Chat Interface**: Full-duplex WebSocket messaging between agent and tenant, featuring remote typing indicators (`isTypingRemote`), message timestamps, and avatar badges.
- **AI Transcript Viewer (`showAiTranscript`)**: Expandable drawer displaying the full conversational transcript between the tenant and the AI Copilot prior to handoff.
- **Internal Staff Notes Toggle**: Switch between posting public customer-visible messages and private staff-only investigation notes (`is_internal = true`).
- **Quick Replies Toolbar**: One-click pre-built response pills (`QUICK_REPLIES`) for common inquiries.
- **Primary Workflow Buttons**:
  - `Release Ticket`: Returns ticket back to the unassigned queue.
  - `Resolve Ticket`: Opens modal requiring a documented resolution summary before closing.
  - `Escalate to Supervisor`: Opens modal with reason (`POLICY_EXCEPTION`, `COMPLAINT_UNRESOLVED`) and priority.
  - `Flag Customer Conduct`: Reports abusive or fraudulent behavior with evidence to Admin.
  - `Hide from Workspace`: Soft-deletes ticket from active agent view.

#### B. Supervisor Command Center
- **Escalated Ticket Queue**: Dedicated queue of cases flagged by agents or auto-escalated by the 3-minute SLA monitor.
- **Case Takeover Action**: `Takeover Case` button enables supervisors to assume direct ownership of critical tickets.
- **Complaints Investigation Console**: Reviews formal tenant-landlord disputes, adds formal investigation findings, posts updates to tenants, or escalates regulatory breaches to Admin.

#### C. Property Verifier Workspace
- **Listing Moderation Queue**: Feed of partner-submitted listings in `PENDING_REVIEW` status.
- **5-Point Inspection Checklist**:
  1. `[x] Title Docs Verified` (Legal ownership / lease authorization)
  2. `[x] Photos Match Reality` (Physical unit inspection)
  3. `[x] Amenities Verified` (Power backup, lift, Wi-Fi, AC operational)
  4. `[x] Deposit Terms Checked` (Compliance with 2–3 month deposit ceiling)
  5. `[x] Geocoding Valid` (Latitude/longitude matches physical address)
- **Moderation Actions**:
  - `Approve & Publish Listing`: Transitions property status to `ACTIVE`, publishing it immediately.
  - `Reject Listing with Feedback`: Opens modal requiring mandatory structured feedback explaining rejection.

---

### 5.3 Portal 3: Property Partner & Field Verifier Portal
*Target Persona*: Landlords, PG operators, and property management organizations (`PartnerDashboardPage.tsx`).

#### A. KYC Onboarding & Verification Gate
- Requires legal business name, contact phone, operating cities, PAN, and GST submission.
- Sensitive tax identifiers are encrypted at rest using **AES-256-GCM**.
- Displays status banner: `PENDING_APPROVAL`, `APPROVED`, or `REJECTED`. Listing creation is locked until KYC approval.

#### B. Listing Management Tab
- **Add Property Listing Modal**: Form capturing title, description, address, coordinates, price, deposit, bedrooms, bathrooms, sqft, room type, meals bundled, Wi-Fi bundled, and amenities list.
- **Listing Lifecycle State Machine**:
  - `DRAFT`: Local partner draft. Actions: `Edit`, `Delete`, `Submit for Review`.
  - `PENDING_REVIEW`: Submitted to verifiers; editing locked. Action: `Withdraw to Draft`.
  - `ACTIVE`: Approved and live on marketplace. Action: `View Public Listing`.
  - `REJECTED`: Displayed with verifier feedback. Action: `Edit & Resubmit`.

#### C. Inquiries & Visit Requests Inbox
- **Enquiries Tab**: Direct tenant messages with preferred move-in dates; buttons to reply and launch live chat.
- **Visits Tab**: Scheduled physical/virtual visit requests; buttons to `Confirm Visit`, `Reschedule`, or `Cancel`.

---

### 5.4 Portal 4: Enterprise Admin Control Center
*Target Persona*: System Administrators and Operations Executives (`AdminDashboardPage.tsx`).

#### A. Platform KPIs & Executive Dashboard
- Real-time platform metrics: Total Verified Listings, Total Registered Renters, Active Property Partners, Open Support Tickets, System Health, and CSAT Satisfaction Rating.
- Live platform audit feed preview with color-coded event badges.

#### B. User & Renter Governance
- Searchable directory of all registered tenant accounts.
- **Renter Activity Timeline Modal**: Inspects complete historical user trail (saved listings, inquiries sent, visits scheduled, support tickets opened).
- **Account Actions**: `Suspend Account` and `Reactivate Account` controls.

#### C. Employee Directory & Role Provisioning
- Listing of all internal staff members.
- `+ Provision New Employee` button: Creates staff account with name, email, temporary password, and initial role.
- `Manage Roles & Authority` Modal: Granular assignment across 8 RBAC roles.
- **Dynamic Token Revocation**: Modifying roles automatically updates the `roles_invalidated_before` timestamp in PostgreSQL, immediately terminating pre-existing JWT sessions.

#### D. Partner KYC & Compliance Management
- Queue of pending partner organizations.
- Inspects business registration details and encrypted PAN/GST records (decrypted and masked in memory for authorized admins).
- Actions: `Approve Partner Organization`, `Reject Partner Organization`, `Suspend Partner`.

#### E. Listing Moderation Oversight
- Global listing review queue with administrative override capabilities (`Approve`, `Reject`).

#### F. Global Support & Live Chat Audit Center
- Global search across all historical support cases.
- **Inspect Transcript & Audit Trail Modal**: Complete historical transcript viewer between renters, support agents, and AI Copilot.
- **Reassign Ticket Action**: Reassigns ticket ownership to another staff member.

#### G. Immutable Platform Security Audit Logs
- Complete security audit log tracking administrative actions (`ROLE_UPDATE`, `USER_SUSPENDED`, `LISTING_APPROVED`, `TICKET_ESCALATED`).
- Filters: Action Type, Actor Email, and Date Range.
- Expandable JSON drawer: Displays exact metadata payload diffs, IP address, and entity IDs.
- Read-only table guaranteed by database foreign key constraints and application-level immutability.

---

# 6. Comprehensive Viva Defense Section

This section contains 20+ anticipated examination questions with detailed, confident speaking points designed for the Viva Voce defense.

---

### 6.1 Architecture & Engineering Trade-Offs

#### Q1. Why did you implement a polyglot microservice architecture (Spring Boot + FastAPI) instead of a single unified backend?
- **Speaking Points**:
  - **Separation of Concerns**: Spring Boot 3.3 (Java 21) excels at enterprise transactional reliability, robust JPA criteria queries, type-safe security filter chains, and multi-threaded WebSocket connections. Conversely, Python 3.12 (FastAPI) is the undisputed industry standard for AI/ML, scientific vector math (NumPy), embedding models (SentenceTransformers), and LLM orchestration.
  - **Hardware & Memory Footprint (8 GB RAM Constraint)**: Re-implementing neural embeddings and NumPy matrix calculations in Java would require bloated JVM memory settings. By bounding Spring Boot to `-Xmx512m` and running an asynchronous Uvicorn Python process, both services coexist with idle RAM consumption under **1.8 GB**, allowing smooth execution on standard student laptops.
  - **Fault Isolation & Independent Scalability**: If an external LLM call experiences high network latency or an embedding task spikes CPU, the transactional gateway (handling property searches, user authentication, and live support chat) remains 100% responsive.

#### Q2. Why did you choose React 18 SPA with Vite over Next.js Server-Side Rendering (SSR)?
- **Speaking Points**:
  - **Application Nature (High Interactivity vs. Static Content)**: RentWise is a dynamic decision-support web application featuring client-side sliders (What-If Simulator), reactive Leaflet geospatial mapping, and live bi-directional WebSocket chat. These components require rich client state rather than static server-rendered HTML.
  - **Zero-Latency In-Browser Math**: Recomputing 7-factor suitability scores in under 5 milliseconds occurs purely in browser memory via TypeScript and Zustand. Next.js SSR would introduce unnecessary network round-trips with zero user-experience benefit.
  - **Deployment Simplicity & Cost**: A Vite SPA compiles into static HTML/CSS/JS assets hostable on free global CDNs (Vercel, Render Static) for $0.00/month, whereas Next.js requires active Node.js server runtimes.

#### Q3. How does the What-If Simulator achieve sub-5 millisecond recalculations?
- **Speaking Points**:
  - The 7-factor mathematical scoring logic is duplicated cleanly in client-side TypeScript (`aiMatchEngine.ts` and `resilienceCalculator.ts`).
  - When the user drags budget, rent, or commute sliders, calculation runs synchronously within browser memory using pre-fetched listing data.
  - In benchmarks, median recalculation latency measured **3.8 milliseconds**, completely eliminating the 200–500 ms latency of server round-trips and enabling fluid 60fps slider interaction.

---

### 6.2 Mathematical Models & Algorithmic Mechanics

#### Q4. Explain the True Cost formula (Equation 3.1) and why it is superior to advertised rent.
- **Speaking Points**:
  - In Indian urban hubs, advertised rent represents only **55% to 65%** of a tenant's recurring monthly cash outflow.
  - Formula: $\text{TrueCost}(L) = R_L + E_L + F_L + I_L + C(d_L, m) + \text{DepCost}(L)$.
  - It exposes hidden costs: commercial electricity tariffs (₹10–14/kWh with peak summer AC surges), daily meal subscriptions (₹3,500–₹5,000/mo), broadband internet, 44 monthly commute trips, and the **Deposit Opportunity Cost** ($\text{Deposit} \times 0.065 / 12$) representing foregone bank interest.
  - It prevents the common student trap where an ₹11,000 unbundled flat ends up costing ₹18,500/month, exceeding a ₹16,000 all-inclusive PG.

#### Q5. Why is Pareto-TOPSIS superior to a standard weighted sum model for property ranking?
- **Speaking Points**:
  - **Dimensional Dominance & Rank Reversal**: In a simple weighted sum, a severely unsafe property (safety rating 1.5/5.0) that is very cheap can achieve a high score simply because currency values (thousands) mathematically overwhelm normalized safety decimals.
  - **Pareto Optimality**: Step 1 performs non-dominated sorting across 4 criteria (True Cost, Commute Time, Safety, Match Score), pruning alternatives that are objectively worse than others in every dimension.
  - **Geometric Distance to Ideal**: TOPSIS normalizes values into dimensionless vectors ($r_{ij} = x_{ij}/\sqrt{\sum x_{kj}^2}$), defines the Positive Ideal Solution ($A^+$) and Negative Ideal Solution ($A^-$), and ranks alternatives by their relative closeness coefficient ($C_i = D_i^- / (D_i^+ + D_i^-)$). This guarantees the top-ranked property has the shortest Euclidean distance to perfection and the longest distance to the worst outcome.

#### Q6. What is the Urban Detour Factor ($K = 1.28$) and why is it necessary?
- **Speaking Points**:
  - Standard Haversine distance calculates Euclidean "as-the-crow-flies" distance across the surface of a sphere.
  - In real-world Indian cities (especially Noida, Gurgaon, and Bengaluru), road travel is constrained by gated sectors, dead ends, railway lines, and expressways.
  - Empirical road-network benchmarking in Delhi-NCR revealed that actual driving routes are on average **28% longer** than straight-line vectors ($d_{\text{road}} = 1.28 \cdot d_{\text{aerial}}$). Failing to include $K$ underestimates daily travel time and monthly transit fares by almost a third.

#### Q7. Explain the statistical distributions used in your 10,000-sample Monte Carlo simulation.
- **Speaking Points**:
  - Real-world expenses follow distinct probability distributions rather than static averages:
    1. *Electricity*: Modeled with a **Log-Normal distribution** ($\sigma = 0.28$) because power bills have a hard baseline but a heavy right-tail skew during summer months due to continuous air conditioning.
    2. *Food & Transit*: Modeled with **Normal distributions** with variance ($\sigma_F = 0.18\mu, \sigma_C = 0.22\mu$) reflecting inflation jitter and surge pricing.
    3. *Emergency Repairs*: Modeled with a **Bernoulli trial** ($p = 0.08$) multiplied by a Uniform distribution (₹500–₹1,500) representing random appliance failures.
    4. *Deposit Deductions*: Modeled with a **Beta distribution** ($\text{Beta}(2, 6)$) representing landlord move-out dispute risk.
  - Aggregating 10,000 iterations produces $P_{10}$ (best case), $P_{50}$ (median), and $P_{90}$ (stress ceiling) percentiles, directly computing the **Budget Breach Probability**.

#### Q8. What is the Zero-MAD safeguard in your Modified Z-Score Anomaly Detector?
- **Speaking Points**:
  - The Modified Z-Score uses Median Absolute Deviation ($\text{MAD} = \text{median}(|x_i - \text{median}(X)|)$), which is robust against extreme outliers.
  - **The Zero-MAD Problem**: In standardized residential sectors (e.g., builder floors in Noida Sector-62), all landlords in a cluster may charge the exact same rent (e.g., ₹12,000). In this scenario, $|x_i - \text{median}| = 0$ for all items, resulting in $\text{MAD} = 0$. Dividing by zero causes a fatal program crash.
  - **The Safeguard**: If $\text{MAD} < 10^{-6}$, RentWise automatically falls back to the Mean Absolute Deviation ($\text{mean}(|x_i - \text{median}|)$) or $1.0$, guaranteeing mathematical stability without crashing the pipeline.

---

### 6.3 Artificial Intelligence, RAG & Hallucination Defense

#### Q9. What is Epistemic Separation and how does it prevent LLM hallucinations?
- **Speaking Points**:
  - Generative LLMs are notorious for inventing non-existent properties, false amenities, or fabricated landlord phone numbers.
  - **Epistemic Separation** creates a strict architectural barrier:
    1. Natural language user queries are translated into structured SQL parameters (locality, budget ceiling, room type).
    2. PostgreSQL executes parameterized queries to fetch authentic, verified database records.
    3. Only verified database rows are injected into the LLM system prompt as immutable grounding facts.
    4. The LLM is restricted to synthesizing conversational comparisons and summarizing reviews. It is physically precluded from inventing listings.
    5. If zero database records match, the system explicitly returns zero matches and provides parameter relaxation guidance.

#### Q10. How does the AI Copilot to Human Agent handoff operate?
- **Speaking Points**:
  - When a tenant encounters complex lease disputes or requests policy exceptions, clicking `Connect to Human Agent` initiates an atomic workflow:
    1. A support ticket is created in PostgreSQL with status `WAITING_FOR_AGENT` and priority `HIGH`.
    2. The full conversation history is serialized into the `ai_transcript` column of the ticket record.
    3. The Spring Boot backend broadcasts a real-time WebSocket event (`EVT_SUPPORT_TICKET_ALERT`) to all connected support specialists.
    4. An agent claims the ticket via an atomic compare-and-swap SQL update, transitioning status to `IN_PROGRESS`.
    5. Both parties transition smoothly into 2-way live chat with full prior context preserved.

#### Q11. How does the review summarizer prevent fake sentiment distortion?
- **Speaking Points**:
  - Rather than letting an LLM generate free-form text, RentWise enforces a strict **Pydantic schema**:
    ```json
    {
      "summary": "Concise 2-line summary",
      "pros": ["Pro 1", "Pro 2", "Pro 3"],
      "cons": ["Con 1", "Con 2"]
    }
    ```
  - The model is prompted to extract only verified claims directly mentioned in tenant reviews. If external LLM calls fail, a deterministic fallback summarizer extracts sentences based on keyword frequency, ensuring zero downtime.

---

### 6.4 Security, Data Protection & Concurrency Controls

#### Q12. How does RentWise comply with India's Digital Personal Data Protection (DPDP) Act 2023?
- **Speaking Points**:
  - **Field-Level Encryption at Rest**: Sensitive partner tax identifiers (PAN and GST numbers) are encrypted using **AES-256-GCM** with 128-bit authentication tags (`CryptoConfig.java`) before persistence into PostgreSQL.
  - **Memory Masking**: Plaintext is never exposed in API responses or logs; values are masked (e.g., `27ABCDE****1Z5`) and decrypted in memory only during authorized administrative compliance audits.
  - **Password Security**: Passwords use BCrypt hashing with work factor 12.
  - **Audit Logging**: Every administrative action, role update, and account status toggle is written to an immutable `audit_logs` table.

#### Q13. How do you prevent Insecure Direct Object Reference (IDOR) attacks in inquiry and visit workflows?
- **Speaking Points**:
  - In early development, updating visit statuses accepted raw entity IDs in request URLs.
  - Security hardening added strict ownership verification in service methods:
    - Renter endpoints verify that `visit.getRenter().getId()` matches the authenticated user principal.
    - Partner endpoints verify that the listing belongs to the user's registered `partner_organization_id`.
    - Unauthorized access attempts immediately throw `AccessDeniedException` and return HTTP 403 Forbidden.

#### Q14. How does the platform handle instantaneous session invalidation upon role changes?
- **Speaking Points**:
  - Stateless JWTs cannot be revoked natively until their expiration time elapses.
  - RentWise implements a high-performance database hook: the `users` table contains a `roles_invalidated_before` timestamp.
  - When an admin promotes, demotes, or suspends an employee, this timestamp is updated to the current time.
  - On every request, `JwtAuthFilter` extracts the token's `issued_at` date. If `issued_at` is earlier than `roles_invalidated_before`, the security context is immediately cleared and the request is rejected with HTTP 401 Unauthorized.

#### Q15. How do you prevent race conditions when multiple support agents attempt to claim the same ticket?
- **Speaking Points**:
  - To prevent multiple agents claiming the same ticket simultaneously, RentWise uses an **atomic Compare-And-Swap (CAS) SQL update** in `SupportTicketRepository.claimTicketAtomically()`:
    ```sql
    UPDATE support_tickets 
    SET assigned_agent_id = :agentId, status = 'IN_PROGRESS', updated_at = CURRENT_TIMESTAMP 
    WHERE id = :ticketId AND status = 'WAITING_FOR_AGENT' AND assigned_agent_id IS NULL;
    ```
  - If two agents click "Claim" concurrently, the database locks the row; the first transaction updates 1 row, while the second updates 0 rows.
  - If the affected row count is 0, the service throws an `IllegalStateException`, notifying the second agent that the ticket was already claimed. This guarantees first-agent-wins concurrency without requiring external distributed locks.

#### Q16. How are WebSockets secured without exposing JWT tokens in URL query strings?
- **Speaking Points**:
  - Browser WebSocket APIs do not support custom HTTP headers (such as `Authorization: Bearer <token>`). Passing tokens in URL query parameters (`/ws?token=...`) exposes them in access logs and browser history.
  - RentWise solves this with **single-use ephemeral handshake tickets**:
    1. Authenticated clients call `POST /api/ws/ticket` using standard Bearer authorization headers.
    2. The backend generates a 256-bit cryptographically secure ticket with a 60-second TTL (`WsTicketService`).
    3. The client connects to `/ws/connect?ticket=<ticket>`.
    4. The handshake interceptor validates and immediately consumes (removes) the ticket from memory, binding the authenticated user identity to the WebSocket session. Replaying the URL fails immediately.

---

### 6.5 Cloud Economics, Scalability & Engineering Roadmap

#### Q17. What is the production Bill of Materials (BOM) to operate RentWise?
- **Speaking Points**:
  - The monthly cloud infrastructure cost totals **$15.20 / month** (~₹1,260):
    - *Neon PostgreSQL*: $0.00 (Free Tier, 0.5 compute units, 3 GB storage).
    - *Render Spring Boot Backend*: $7.00 (512 MB RAM, 0.5 CPU).
    - *Render FastAPI AI Service*: $7.00 (512 MB RAM, 0.5 CPU).
    - *Vercel Frontend CDN*: $0.00 (Free Tier).
    - *OpenRouter LLM API*: ~$1.20 (~500k input / 100k output tokens).
  - This lean architectural profile easily supports up to **10,000 monthly active user sessions**.

#### Q18. What automated test coverage does RentWise maintain?
- **Speaking Points**:
  - The project maintains **74 automated test cases** across all tiers with a **100% pass rate**:
    - *Spring Boot Backend*: 20 JUnit 5 & Mockito integration tests validating security filters, CAS ticket claims, and JPA specifications.
    - *FastAPI AI Service*: 16 Pytest tests validating Pareto-TOPSIS ranking, Monte Carlo risk bounds, and Modified Z-score Zero-MAD safeguards.
    - *React Frontend*: 30 Vitest unit tests verifying state stores, True Cost formatters, and What-If simulator math.
    - *End-to-End*: 8 Playwright E2E browser tests verifying complete user discovery and ticket claim journeys.

#### Q19. What are the key future engineering enhancements planned for RentWise?
- **Speaking Points**:
  1. **True Cost Lock via OCR**: Post-move-in expense tracking using mobile camera OCR on utility receipts to continuously fine-tune city-level cost models.
  2. **Dynamic GTFS Transit Isochrones**: Integrating General Transit Feed Specification (GTFS) feeds from Delhi Metro and Bengaluru BMTC to show real-time rush-hour travel polygons.
  3. **Automated Rent Negotiation Copilot**: Generating automated counter-offer letters and neighborhood rent comps to assist students in lease negotiations.
  4. **Server-Sent Events (SSE) Streaming**: Implementing token-by-token streaming for the AI Copilot to enhance perceived conversational responsiveness.

#### Q20. In one concise sentence, what is the core contribution of RentWise to Computer Science and Society?
- **Speaking Points**:
  - *"RentWise bridges the critical gap between raw real estate listings and tenant financial survival by combining multi-criteria Pareto-TOPSIS decision analysis, stochastic Monte Carlo risk modeling, and zero-hallucination conversational AI into a unified, privacy-compliant platform."*

---
*End of Viva Voce Preparation Guide — RentWise Major Project 2026*
