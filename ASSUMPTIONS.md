# RENTIQ Technical Assumptions & Tradeoffs

## 1. No Docker
The user explicitly specified an 8GB RAM Windows environment and forbade Docker. Running Docker Desktop on an 8GB machine alongside an IDE, browser, and language servers often leads to swapping, sluggishness, and OOM kills.
**Tradeoff:** Setup requires manual installation of Node, JDK 21, Python 3.11, and running three separate terminals. We mitigate this by clearly documenting the manual start commands in the README.

## 2. Separate AI Service (FastAPI) vs Unified Spring Boot
We chose to split the backend into a Spring Boot API (for CRUD, Auth, Business Logic) and a FastAPI service (for LLM orchestration and embedding search).
**Tradeoff:** Increases operational complexity by requiring another process to run. However, Python has the richest ecosystem for AI (LangChain, HuggingFace, sentence-transformers). Rewriting AI features in Java would have been slow and error-prone.

## 3. Spring Boot Memory Limits
We explicitly bound the Spring Boot development server to -Xmx512m.
**Tradeoff:** Prevents Java from consuming all available memory on the 8GB machine, ensuring enough RAM remains for Vite, FastAPI, and Postgres/Neon.

## 4. Neon Serverless Postgres
The user provided a Neon connection string.
**Tradeoff:** Using Neon avoids the need to run Postgres locally, saving significant RAM. We separated the pooled connection (for normal app use) from the direct connection (required for Flyway schema migrations).

## 5. React + Vite (SPA) vs Next.js
We used React + Vite + React Router instead of Next.js.
**Tradeoff:** We sacrifice SSR and SEO out of the box. But since this is a highly interactive application where SEO is secondary to user experience, an SPA simplifies the mental model and builds faster in development environments with constrained memory.

## 6. Client-Side Simulator Calculation
The What-If Simulator recalculates scores directly in the browser.
**Tradeoff:** We mirror the scoring logic (budget, distance, amenities) in both Python (for DB sorting/AI) and TypeScript (for instant UI feedback). This duplicates logic but provides a zero-latency UX without thrashing the backend.
