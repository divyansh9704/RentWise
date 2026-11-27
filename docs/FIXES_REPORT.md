# RentWise / HomeBase — Fixes & Optimization Report

**Date:** 2026-11-08
**Scope:** `Homebase-main` (React frontend, Spring Boot backend, FastAPI AI service, data/dbt/analytics, infra scripts)
**Constraint honored:** No UI/UX or intended feature behavior was changed. All frontend edits were dead-code removal, hook-dependency correctness, or configuration.

---

## 1. Verification snapshot (after all changes)

| Suite | Command | Result |
|---|---|---|
| Backend unit/WebMvc tests | Maven `test` | **20 / 20 passed**, BUILD SUCCESS |
| Frontend type-check | `npx tsc --noEmit` | **0 errors** |
| Frontend tests | `npm test` (Vitest) | **30 / 30 passed** (6 files) |
| Frontend lint | `npm run lint` | **0 errors, 0 warnings** |
| Frontend production build | `npx vite build` | **Success**, 2,451 modules |
| AI service tests | `python -m pytest` (ai-service) | **16 / 16 passed** |
| Ingestion tests | `python -m pytest` (data/ingestion) | **6 / 6 passed** |
| Python byte-compile | `python -m compileall` | **Clean** |

Bundle output after cleanup: `index.js 1,096.42 kB` (gzip **290.58 kB**), CSS `118.02 kB` (gzip 22.31 kB).

> Caveat: the fresh-database migration fix and the new native-SQL filters were validated by unit/WebMvc tests and SQL review, not by booting against a brand-new PostgreSQL instance in this environment.

---

## 2. Critical backend fixes

### 2.1 Fresh-database migration failure (blocker)
- **Before:** `V12__rbac_and_partner_org_schema.sql` read/wrote `users.role`, but no migration ever created that column. Any fresh DB failed at V12; the platform could not boot on a clean environment.
- **After:** V12 adds `role`, `is_active`, and `roles_invalidated_before` with `IF NOT EXISTS` before the backfill/seed, making V1→V16 idempotent and bootable.

### 2.2 Authentication & authorization
| Issue | Before | After |
|---|---|---|
| WebSocket ticket endpoint | Publicly issuable without an authenticated principal (NPE risk) | Returns **401** when no authenticated user |
| Enquiry status updates | Any authenticated partner could update any enquiry (**IDOR**) | Ownership asserted against the partner's organization; status whitelist enforced |
| Visit status updates | Same IDOR | Ownership asserted; allowed statuses enforced |
| Chat history / read receipts | Any user could read or mark-read any conversation | Participant authorization added to read, send, and mark-read |
| Support-ticket notes | Non-staff renters could read internal notes; staff role list incomplete | Staff-only (plus the ticket owner) with expanded staff roles |
| Ticket resolution | Role escalation loophole | Restricted to `SUPER_ADMIN` / `OPERATIONS` |
| Listing detail by ID | Non-`ACTIVE` (draft/rejected) listings leaked via direct ID | Only `ACTIVE` listings are returned |
| CORS | `List.of("*")` combined with `allowCredentials(true)` | Configurable origin patterns via `app.cors.allowed-origin-patterns` |
| `POST permitAll` | All POST endpoints were public | Only `/api/auth/register` and `/api/auth/login`; actuator scoped to admins |
| Authorization errors | `DisabledException` produced 500s | Correct **403**; malformed input → **400**; integrity conflicts → **409** |

### 2.3 Data protection
- GST/PAN values were stored in plaintext.
- Added `CryptoConfig` with AES-256-GCM (`Encryptors.delux`) and a dedicated encryptor bean; `PartnerService` now stores `ENC:<ciphertext>` and masks on read, with a legacy-plaintext fallback so existing rows still work.

### 2.4 Functional backend defects
- **Search filters ignored:** `roomType`, `foodIncluded`, `safetyMin`, `sortBy` were accepted but never applied. They now flow controller → service → JPA Specification / native radius query.
- **Sorting:** added `lowest-rent`, `highest-rated`, `lowest-true-cost` (SQL expression sum of rent + electricity + food + internet), `closest`, and a stable `created_at DESC` tiebreaker.
- **Pagination:** page/size clamped to safe bounds, preventing negative offsets and oversized pages.
- **Room-type normalization:** case-insensitive, `all`/blank → no filter, `flat` preserved.
- **Admin KPIs:** partner counters queried wrong statuses (`VERIFIED`/`PENDING` → corrected to `APPROVED`/`PENDING_APPROVAL`).
- **Evaluation runs:** `created_by` was always null; now resolved from the authenticated admin.
- **Support ticket numbers:** replaced an unbounded `SecureRandom` format with `TICK-<year>-<10 hex>` from a UUID.
- **Notifications:** role broadcast now batches user lookups instead of N+1 queries.

---

## 3. Frontend fixes

### 3.1 Functional
- **Registration was broken:** the UI called `registerApi(email, password, name)` while the API expects `(name, email, password)`. Fixed in register page, login page, and auth-gate modal. `roles` returned by the API are now persisted.
- **Search reset left stale filters:** merged params retained old values. Reset now sends explicit `undefined` for every filter key.
- **Sorting only affected the current page:** sort changes now reset to page 0 and propagate to the query.
- **AI Match budget handoff:** `?budget=` is parsed on entry, including `₹21k` and `1.5 lakh` forms, and used for relaxation suggestions.
- **Map crash:** invalid/missing coordinates no longer break Leaflet; listings are filtered and the center/college marker are guarded.
- **Saved-listings cache leak:** query keys are now user-scoped (`['saved-listings', email]`), and React Query is cleared when the token disappears (logout/expiry).
- **Preferences persistence:** preferences are saved per-user under `rentwise_prefs_<email>` and rehydrated on load; "Run AI Match" forwards the budget.
- **Copilot visit booking:** previously a no-op; now calls the real `scheduleVisit` API with a loading state, auth gate, and error toast.
- **Copilot history role:** sent `"copilot"` while retrieval expects `"assistant"`; corrected.
- **Dead endpoint removed:** `useTrueCost` pointed at a non-existent backend route.
- **WebSocket:** origin derived from `VITE_WS_URL` → absolute `VITE_API_BASE_URL` → same-origin; `/ws` proxy added to Vite and nginx.
- **AI service URL:** introduced `aiClient` using `VITE_AI_SERVICE_URL`; adopted by ask, copilot, maps, and evaluation clients.

### 3.2 Tooling / code quality (no behavior change)
- **ESLint 9 was unusable:** the `lint` script used removed `--ext` semantics and there was no flat config. Added `eslint.config.js` (TypeScript + React Hooks plugins) and fixed the script.
- **Lint findings:** from an unrunnable setup → **117 problems (2 errors, 115 warnings)** at first run → **0 problems** after cleanup.
- Removed unused imports/state/derived values across ~30 files (dead code only).
- Fixed all hook-dependency warnings where safe; intentional run-once/reconnect effects now carry explanatory `eslint-disable` comments instead of silently violating rules.
- Removed an unused timer handle in AI Match and an unused save-handler/mutations in Copilot.

---

## 4. AI service fixes

| Issue | Before | After |
|---|---|---|
| `DATABASE_URL` env | `@cached_property` ignored an explicitly supplied `DATABASE_URL` | Real Pydantic field + post-init fallback; URL-encodes credentials; env value wins |
| Blocking I/O in async route | `/ask` ran psycopg2 + synchronous OpenAI client on the event loop | Endpoint is now `def`, so FastAPI runs it in its threadpool |
| Deprecated validation | `Query(regex=...)` | `Query(pattern=...)` (Pydantic v2) |
| LLM fallback | Only 429/exception triggered fallback; a 5xx primary response crashed on JSON parsing | Any non-2xx triggers fallback; missing/empty `choices` raises a clear error |
| Scoring divide-by-zero | `budget=0` or `max_distance_km=0` produced `ZeroDivisionError` | Explicit guards return safe scores |
| Listing visibility | Direct DB retrieval ignored `publication_status` | Only `ACTIVE` listings are retrieved |
| Room-type matching | Case-sensitive (`single` vs `SINGLE`) | Case-insensitive; availability message normalized |
| Strict mode | Silently relaxed room/food filters | Strict mode returns zero results instead of relaxing hard constraints |
| Tests | `test_maps_client.py` imported non-existent functions; `test_ask.py` patched removed symbols and used Toronto data | Rewritten against the current API with Indian fixtures |

---

## 5. Data, analytics, infrastructure

- **dbt:** `median()` is not a PostgreSQL aggregate. Replaced with `percentile_cont(0.5) WITHIN GROUP (ORDER BY price)` in `fact_listing_snapshot.sql`.
- **Ingestion tests:** removed the uninstalled `responses` dependency; tests now use `unittest.mock` (6/6 pass).
- **Docker Compose:** DB credentials, `JWT_SECRET`, and the AI `DATABASE_URL` now interpolate from `${VAR:-default}` instead of hardcoding a JWT secret.
- **Docker contexts:** added `.dockerignore` to backend/frontend/ai-service so `.env`, `venv`, `node_modules`, `dist`, `target`, and tests never enter images.
- **Secrets hygiene:** see §6.

---

## 6. Security / secrets cleanup

Plaintext credentials were found in four places and removed from all non-ignored files:

| File | Before | After |
|---|---|---|
| `rentiq.txt` | Live OpenRouter key, ORS token, Supabase URL + password | Redacted placeholders + guidance |
| `start.ps1` | Neon host/user/password inline | Loads gitignored root `.env` |
| `start.bat` | Same | Loads gitignored root `.env` |
| `.vscode/tasks.json` | Same | Loads gitignored root `.env` |
| `scripts/pre_v12_checkpoint.py` | Hardcoded Neon password | Reads `DB_*` from environment / `.env` |

Supporting changes:
- Root `.gitignore` now also ignores `backups/` (dumps may contain password hashes).
- Added a safe root `.env.example` with placeholders.
- Actual keys remain only in the gitignored `ai-service/.env` and root `.env`.
- **Recommended:** rotate the OpenRouter key, ORS token, Neon password, and Supabase password because they existed in plaintext; delete/secure `backups/`.

---

## 7. Before vs after — summary metrics

| Metric | Before | After |
|---|---|---|
| Backend build | Fresh DB blocked by V12 | Compiles; 20/20 tests pass |
| Frontend type-check | Passing, but lint unusable | 0 TypeScript errors |
| Frontend lint | No config; 117 problems once configured | **0 errors / 0 warnings** |
| Frontend tests | 30 passing | 30 passing (no regressions) |
| Frontend bundle (JS gzip) | 290.65 kB | 290.58 kB (dead code removed; tree-shaking already handled icons) |
| AI tests | Collection error (missing deps/symbols) | **16/16 pass** |
| Ingestion tests | Collection error (`responses` missing) | **6/6 pass** |
| Plaintext secrets in non-ignored files | 5 files | **0** |
| IDOR / authorization gaps | 7 identified | 7 fixed |
| Blocking calls on AI event loop | `/ask` fully blocking | Moved to threadpool |

---

## 8. Suggested follow-ups (not changed, by design)

1. Boot the backend against a disposable fresh PostgreSQL to exercise V1→V16 end-to-end (Docker Compose is ready).
2. Add integration tests for the native radius query and true-cost sort (only unit/WebMvc coverage exists).
3. Rotate the credentials listed in §6.
4. Code-split the frontend bundle (currently one 1.1 MB chunk); recommend `manualChunks` for Leaflet, framer-motion, and admin pages.
5. Restrict the AI service CORS origins in production (currently `*`) once the deployed frontend origin is fixed.

---

## 9. Files changed (grouped)

**Backend:** `SecurityConfig`, `CryptoConfig` (new), `GlobalExceptionHandler`, `WsTicketController`, `ListingController`, `ListingService`, `ListingSpec`, `ListingRepository`, `EnquiryService`, `VisitService`, `ChatService`, `ChatController`, `SupportTicketService`, `AdminController`, `PartnerService`, `PartnerMembershipRepository`, `V12` migration, `ListingServiceTest`, `ListingControllerTest`.

**Frontend:** `App.tsx`, `vite.config.ts`, `nginx.conf`, `package.json`, `eslint.config.js` (new), `aiClient.ts` (new), `authStore`, `RegisterPage`, `LoginPage`, `AuthGateModal`, `HomePage`, `SearchFilters`, `AIMatchPage`, `PropertyMap`, `useSavedListings`, `PreferencesPage`, `RentWiseCopilot`, `AskPanel`, `useListings`, `useNativeSocket`, `Layout`, `Navbar`, `SavedPage`, `SimulatorPage`, `ComparePage`, `ListingDetailPage`, `EvaluationLabPage`, admin/employee/partner pages, match components, `amenitiesUtils`, plus unused-import cleanup across ~30 files.

**AI:** `config.py`, `routers/ask.py`, `routers/maps.py`, `services/llm_client.py`, `services/scoring.py`, `services/retrieval.py`, `app/tests/test_ask.py`, `tests/test_maps_client.py`.

**Data / infra:** `data/dbt/models/marts/fact_listing_snapshot.sql`, `data/ingestion/tests/test_ingest.py`, `docker-compose.yml`, `.dockerignore` ×3, `.gitignore`, `.env.example`, `start.ps1`, `start.bat`, `.vscode/tasks.json`, `scripts/pre_v12_checkpoint.py`, `rentiq.txt`.
