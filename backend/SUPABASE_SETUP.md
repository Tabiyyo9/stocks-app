# Supabase Integration & Auth Verification Guide

The backend schema and authentication middleware are now finalized and built to handle the ControlStock Multi-Plant model (`user_plant_access` mapping).

Use this guide after setting up your real Supabase project to inject the environment values and push the data model.

---

## 1. Environment Finalization

Once your Supabase Project is created, populate these `backend/.env` and `frontend/.env` values.

### `backend/.env` (Secure - Do NOT expose)
```env
PORT=5000

# [DATABASE CONFIG]
# Found in: Supabase Dashboard -> Project Settings -> Database -> Connection String (URI)
# Note: Use your actual real DB password in the string
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres

# ------------ AUTHENTICATION STRATEGY SELECTION ------------
# Our backend uses a dynamic fallback strategy. The verification mode 
# is selected based on which variables you define below.

# [OPTION A: ASYMMETRIC / JWKS (RECOMMENDED)]
# If this is filled, the backend will dynamically fetch your project's public signing keys
# directly from Supabase to verify JWTs securely. 
# URL Format: https://[YOUR-PROJECT-REF].supabase.co/auth/v1/.well-known/jwks.json
JWKS_URI=

# [OPTION B: SYMMETRIC SECRET (FALLBACK)]
# Only used if JWKS_URI is empty or fails to resolve.
# Found in: Supabase Dashboard -> Project Settings -> API -> JWT Secret
JWT_SECRET=
```

### `frontend/.env` (Safe for Browser)
```env
# Found in: Supabase Dashboard -> Project Settings -> API -> Project URL
VITE_SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co

# Found in: Supabase Dashboard -> Project Settings -> API -> Project API Keys (anon / public)
VITE_SUPABASE_ANON_KEY=
```

---

## 2. Authentication Verification Mode: How It Works

The middleware (`backend/src/middlewares/auth.ts`) is designed to be **extensible**. It reads from your `.env` to determine the active strategy automatically:

1. **JWKS Check (Priority):** It looks for `process.env.JWKS_URI` first. If present, it uses `jwks-rsa` to request the asymmetric Public Key directly from Supabase's standardized OAuth endpoint (`.well-known/jwks.json`).
2. **Symmetric Fallback:** If `JWKS_URI` is missing, or if Supabase changes endpoints causing the JWKS fetch to fail gracefully, the middleware falls back to `process.env.JWT_SECRET`.
3. **Rejection:** If neither is provided, API access closes down with a `500 Server Error`.

**Recommendation:** Fill in BOTH `JWKS_URI` and `JWT_SECRET` in your local `backend/.env` for maximum redundancy during development and production.

---

## 3. Database Push Strategy (Migration Order)

Once `DATABASE_URL` is mapped to your real Supabase instance, run these commands inside the `backend/` folder sequentially:

### Step 1: Push Schema to Supabase
```bash
npm run db:generate   # Safely checks if SQL files need updating locally
npm run db:push       # Forces Drizzle to sync your table schemas directly to Supabase Postgres
```
*Wait for this to complete. Drizzle will generate the `users`, `materials`, `user_plant_access`, `stocks`, `transactions`, `audit_logs`, and `restock_logs` tables.*

### Step 2: Seed the Roles & Plants
Since Supabase manages actual user "Auth" through the `auth.users` schema (handled via Frontend signup/login), you will need to map users inside our custom `public.users` schema to assign their roles and plant boundaries.

*You can test this by running SQL manually in Supabase SQL Editor:*
```sql
-- 1. Create the App User Profile
INSERT INTO public.users (id, email, role, is_active) 
VALUES ('auth-uuid-from-supabase', 'budi@stockcs.com', 'cs_user', true);

-- 2. Assign Many-to-Many Plant Access (e.g., Plant 2 and Plant 3)
INSERT INTO public.user_plant_access (user_id, plant) VALUES ('auth-uuid-from-supabase', 'P2');
INSERT INTO public.user_plant_access (user_id, plant) VALUES ('auth-uuid-from-supabase', 'P3');
```

---
**Status**: All backend safety prerequisites complete! You can connect the real Supabase project whenever you are ready.
