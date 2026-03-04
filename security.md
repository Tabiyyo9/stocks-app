# ControlStock - Phase 1 Testing & Security Addendum (Antigravity Reference)

Version: v1.0 (Phase 1 addendum)
Purpose: Supplemental execution context for Antigravity so Phase 1 is built with testing, security, and database integrity from the start.
Scope: Phase 1 only (Setup, schema, auth baseline, core transaction engine, essential read endpoints, basic UI pages)

---

## 1. Why this addendum exists

The main MasterPlan + ExecutionSpec already defines product flow and architecture. This addendum adds explicit requirements for:
- testing per task (not postponed)
- security controls per endpoint
- database integrity protections
- acceptance proof format after each task

This is to avoid a "happy path only" implementation.

---

## 2. Phase 1 scope lock (strict)

### In scope for Phase 1
- Project setup (frontend + backend)
- PWA base setup (not full offline sync yet)
- Drizzle schema + migrations for:
  - users
  - materials
  - stocks
  - transactions
  - audit_logs
- Seed import from `masterdata.xlsx`
- Auth baseline using **Supabase Auth only** (Phase 1 final choice)
- Role checks (`admin`, `cs_user`)
- Plant isolation for `cs_user`
- Core stock mutation endpoint:
  - `POST /api/transactions` with `trx_type` = `withdrawal` or `restock`
- Essential read endpoints:
  - `GET /api/stocks`
  - `GET /api/admin/alerts`
  - `GET /api/transactions/me`
- Basic UI pages (mobile operator: Input/Stok/Riwayat, admin: Alert table)

### Out of scope (defer)
- PO lifecycle status (`pending_order`, `ordered`, `received`)
- `PATCH /api/admin/alerts/:id/status`
- SharePoint export
- Full WhatsApp bot runtime integration (endpoint spec may remain in docs)
- Advanced analytics charts and forecasting
- Full offline sync queue engine (IndexedDB sync worker can be Phase 2)

---

## 3. Non-negotiable implementation rules (Phase 1)

### 3.1 API and naming consistency
Use these exact names in Phase 1:
- `GET /api/transactions/me` (not `/my`)
- bot auth header spec: `X-Bot-Api-Key` (for future bot endpoint consistency)
- `POST /api/transactions` is the unified mutation endpoint (withdrawal + restock)

### 3.2 Server-side shift detection (exact boundary)
Backend is source of truth for shift calculation.
- Shift 1: `07:00:00 <= t < 15:00:00`
- Shift 2: `15:00:00 <= t < 23:00:00`
- Shift 3: otherwise

Timezone policy for Phase 1: **Asia/Jakarta**.

### 3.3 Idempotency for stock mutation (mandatory)
`transactions.client_txn_id` must be unique and enforced in DB + app logic.
This prevents double stock deduction from retry / unstable connection / duplicate submit.

### 3.4 Backend is source of truth
Frontend cannot be trusted for:
- role
- plant access
- final shift
- final stock availability
- authorization decisions

---

## 4. Database integrity and hardening (Phase 1)

These must be implemented at DB/schema level where possible, not only in application code.

### 4.1 Required constraints
- `transactions.client_txn_id` UNIQUE
- foreign keys for `user_id`, `material_id`
- `stocks.current_qty >= 0` CHECK constraint (or equivalent guard strategy if ORM limitation; document fallback)
- non-null critical fields (`trx_type`, `qty_used` or `qty`, `created_at`, etc.)

### 4.2 Data type guidance (consistency)
- `qty_used` may remain integer in Phase 1 because stock is tracked in whole package units (Pail/Box/Pcs)
- If future fractional package handling is needed, migrate to numeric later
- `shift` should be explicitly documented as integer or text enum and used consistently across schema/API/frontend

### 4.3 Locking / atomicity for stock mutation
For `POST /api/transactions`, stock mutation must be atomic.
Minimum acceptable behavior:
- begin DB transaction
- lock/read target stock row (or equivalent serialized mutation strategy)
- validate available stock (for withdrawal)
- update stock
- insert transaction log
- insert audit log (or defer with explicit note)
- commit

On failure: rollback everything.

### 4.4 Seed import safety (`masterdata.xlsx`)
Seed process must:
- validate required columns exist
- skip/report invalid rows with row number + reason
- avoid duplicate materials if rerun (document strategy: upsert/skip/fail)
- create `stocks` initial row for every valid material

---

## 5. Security requirements for Phase 1 (mandatory)

## 5.1 Authentication and authorization
- Verify Supabase JWT in backend middleware
- Derive role + plant access from backend user/profile lookup (not request body)
- Protect admin endpoints (`/api/admin/*`) with role check
- Enforce plant isolation for `cs_user` on all relevant endpoints and transactions

### Required negative scenarios
- No token -> 401
- Invalid token -> 401
- `cs_user` calling admin endpoint -> 403
- `cs_user` attempts mutation on material from unauthorized plant -> 403

## 5.2 Input validation
Validate all endpoint inputs (body/query/params) on backend.
Examples:
- `client_txn_id` must be UUID
- `material_id` must be valid type/format
- `trx_type` in allowed enum (`withdrawal`, `restock`)
- quantity must be positive integer (> 0 in Phase 1)
- pagination limit (if present) must be bounded

Return safe structured errors; do not expose stack traces.

## 5.3 API hardening basics (Phase 1)
- `express.json()` with size limit (e.g. `1mb`)
- CORS restricted by environment (dev can be permissive, prod should whitelist)
- Use security headers middleware (e.g. helmet)
- Rate limiting at least for auth-adjacent and future bot endpoint routes
- No secrets in logs (`DATABASE_URL`, tokens, API keys)

## 5.4 SQL injection and query safety
- Use Drizzle ORM / parameterized queries only
- Avoid interpolating raw user input into SQL
- If raw SQL is unavoidable for a query, parameterize and document why

## 5.5 Error handling policy
Centralize error handling and map to consistent responses:
- 400 Bad Request -> invalid payload/params
- 401 Unauthorized -> missing/invalid auth
- 403 Forbidden -> role or plant violation
- 404 Not Found -> missing resource
- 409 Conflict -> duplicate `client_txn_id` or stock conflict
- 422 Unprocessable Entity -> insufficient stock (optional if using 409; choose one and stay consistent)
- 500 Internal Server Error -> generic safe message only

---

## 6. Testing policy for Phase 1 (mandatory per backend task)

Every backend task in Phase 1 must ship with tests. Minimum required:

### 6.1 Test layers
1. Unit tests (business logic helpers)
2. API/integration tests (endpoint behavior)
3. Negative tests (invalid/unauthorized/conflict scenarios)

### 6.2 Core functions that should have unit tests
- shift detection function (boundary times)
- safety stock calculation (`30% * stock_produksi`)
- transaction payload validator (if extracted)
- idempotency duplicate handling helper (if extracted)

### 6.3 Endpoint test coverage required

#### `POST /api/transactions`
Must test:
- successful withdrawal
- successful restock
- invalid body (missing field / wrong type)
- qty <= 0
- duplicate `client_txn_id`
- insufficient stock on withdrawal
- unauthorized (no token)
- forbidden (wrong role / wrong plant)

#### `GET /api/stocks`
Must test:
- success (admin)
- success with plant-filtered result (cs_user if applicable)
- unauthorized
- forbidden scope access (if endpoint accepts plant query and cs_user tries another plant)

#### `GET /api/admin/alerts`
Must test:
- success (admin only)
- threshold logic correctness (`current_qty <= safety_stock`)
- unauthorized
- forbidden (`cs_user`)

#### `GET /api/transactions/me`
Must test:
- returns only authenticated user's transactions
- unauthorized
- pagination/limit validation (if implemented)

### 6.4 Seed tests / validation checks (acceptable as script validation output if full test is heavy)
- valid workbook imports correctly
- invalid/missing column produces clear error
- row with invalid data is reported and skipped/fails according to chosen strategy
- rerun behavior documented and tested manually or automated

---

## 7. Phase 1 acceptance criteria (definition of done)

Phase 1 can be marked complete only if all are true:

### Setup and infra
- frontend runs in dev mode
- backend runs in dev mode
- Drizzle can generate/push schema to Supabase PostgreSQL
- `.env` template documented (no real secrets committed)

### Schema and integrity
- all Phase 1 tables exist (`users`, `materials`, `stocks`, `transactions`, `audit_logs`)
- `client_txn_id` unique is enforced
- stock mutation logic prevents negative stock

### Security and auth
- protected endpoints reject unauthorized requests
- admin routes reject `cs_user`
- plant isolation is enforced in mutation and reads

### Testing
- tests exist for core Phase 1 endpoints
- test report is provided (passed/failed summary)
- negative cases included (not success-only)

### Documentation/proof from Antigravity
For each Phase 1 task, Antigravity must return:
1. What was implemented
2. Files changed
3. How to run (if needed)
4. Tests added
5. Test results summary
6. Security checks added
7. Known limitations / assumptions

---

## 8. Recommended task-by-task prompt additions (Phase 1 only)

Add this to the end of each Antigravity Phase 1 task prompt:

"Testing and security are mandatory for this task. Include API/integration tests for the implemented endpoint(s), add negative cases (invalid input, unauthorized, forbidden, conflict/insufficient stock where relevant), and summarize test results. Enforce backend validation, role authorization, plant isolation, safe errors, and DB integrity protections."

---

## 9. Minimal Phase 1 security checklist (quick review)

Use this checklist before accepting a task:

- [ ] JWT verified in backend
- [ ] Role checked in backend
- [ ] Plant isolation enforced
- [ ] Input validated on backend
- [ ] No raw SQL from user input
- [ ] `client_txn_id` unique enforced
- [ ] Stock mutation atomic
- [ ] Negative stock blocked
- [ ] Safe error responses (no stack trace leaks)
- [ ] Tests include negative/unauthorized cases

---

## 10. Notes for Antigravity (important)

- Do not overbuild Phase 1. Focus on correctness, integrity, and testability.
- Build small increments and report evidence after each task.
- If any implementation deviates from the main ExecutionSpec, explicitly list the deviation and reason before proceeding.

