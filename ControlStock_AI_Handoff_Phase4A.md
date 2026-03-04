# ControlStock AI Handoff Document (End of Phase 4A)

## 📌 Context
This document serves as a bridge for AI agents taking over the **ControlStock** project (a Production Material Control System PWA). It summarizes the current state of the codebase, architectural decisions, completed work up to **Phase 4A**, and core logic to evaluate or build upon in subsequent phases (specifically moving towards Phase 4B).

---

## 🏗 System Architecture & Stack
- **Backend**: Node.js, Express, TypeScript.
- **Database**: PostgreSQL (hosted on Supabase) accessed via **Drizzle ORM**.
- **Authentication**: **Supabase Auth (JWT)**. The backend uses the Supabase JWKS endpoint to verify tokens natively without hitting the database.
- **Frontend**: React 19, Vite, TypeScript.
- **Styling**: **Tailwind CSS v4** (stabilized and running cleanly on Vite plugin `@tailwindcss/vite`).
- **State Management**: Zustand (`useAuthStore`).
- **Data Fetching**: Axios interceptors that auto-inject the Supabase JWT.

---

## ✅ Completed Work (Phase 1 to Phase 4A)
1. **Phase 1 (Setup)**: 
   - Monorepo-style structure (`frontend/` & `backend/`).
   - Tailwind v4 configured correctly in frontend (`index.css` uses `@import "tailwindcss";`).
2. **Phase 2 (Core & Auth)**: 
   - Supabase project linked.
   - Master data schemas created (`users`, `user_plant_access`, `materials`, `stocks`, `transactions`).
   - **Multi-Plant Authorization Model**: Users hold an array of `allowedPlants[]` generated via a M:N relation in the DB. The JWT middleware injects this into the request context.
3. **Phase 3 (Transaction Engine)**: 
   - Backend APIs for `GET /api/stocks`, `GET /api/materials/cascade`, and `POST /api/transactions`.
   - Business Logic applied (Atomic stock mutation, automatic Shift calculation, Idempotency via `client_txn_id`).
4. **Phase 4A (Mobile PWA Shell)**:
   - **UI Shell**: Designed primarily for mobile (Scandinavian minimalist web / Neo-minimalism).
   - **TopHeader**: Features clear Online/Offline badging, profile info, and a **Conditional Plant Switcher** (only renders as an interactive dropdown if `allowedPlants.length > 1`). Designed with glassmorphism (`backdrop-blur-xl`).
   - **BottomNav**: Implemented as a "floating pill" style navigation that sits above the content, similar to modern iOS PWAs.
   - **Input Page (`src/pages/cs/Input.tsx`)**: A multi-step cascading wizard (Plant -> Line -> Variant -> Material -> Qty). Uses a Bento-grid/Neo-brutalist interaction model with robust button targets for operators on the factory floor.

---

## 🗂 File Structure Overview

```text
stockcs-app/
├── backend/
│   ├── src/
│   │   ├── db/            # Drizzle ORM Setup & Schema (schema.ts)
│   │   ├── middlewares/   # JWT Verification, Role/Plant Authorization
│   │   ├── routes/        # API Endpoints (materials.ts, stocks.ts, transactions.ts)
│   │   └── index.ts       # Express Server Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    
│   │   │   └── layout/    # TopHeader.tsx, BottomNav.tsx, MainLayout.tsx
│   │   ├── lib/           # api.ts (Axios), supabase.ts (Client)
│   │   ├── pages/         
│   │   │   ├── auth/      # Login.tsx
│   │   │   ├── cs/        # Input.tsx (Transaction UI), Home.tsx, etc.
│   │   │   └── admin/     # Dashboard.tsx
│   │   ├── store/         # authStore.ts (Zustand state holds `user`, `activePlant`, `session`)
│   │   ├── App.tsx        # React Router mapping roles
│   │   └── index.css      # Tailwind v4 configuration root & Design System variables
│   ├── vite.config.ts     # PWA configuration
│   └── package.json
├── Addendum.md            # GLOBAL RULES & Governance constraints (MUST READ)
└── humanize.md            # UI/UX Aesthetic Rules
```

---

## 🧠 Core Logic to Understand

### 1. Plant Isolation & Selection
- **Backend Policy**: The `authMiddleware` reads the JWT to identify the user. It looks up `user_plant_access` to generate `req.user.allowedPlants[]`. Any action (e.g., getting stocks) strictly checks if the user's active/requested plant is in their `allowedPlants`.
- **Frontend Policy**: In `useAuthStore`, `user.allowedPlants` is maintained.
  - If length is 1: `activePlant` is auto-set, and the UI displays static text.
  - If length > 1: The user sees a dropdown in `TopHeader.tsx` to switch contexts.

### 2. Transaction Flow (Cascading)
The `Input.tsx` wizard uses local state to gate steps.
- **Step 1/2**: Line/Variant mock selection unlocks Step 3.
- **Step 3**: Fires an API call to `GET /api/materials/cascade?plant=X&line=Y&variant=Z` to dynamically fetch parts.
- **Step 4**: Quantity and type (Pemakaian vs Restock). The actual submission will (in Phase 4B) hit the IndexedDB Queue, but currently tests local validation.

### 3. UI Aesthetics
Conform strictly to the `humanize.md` rules inside this repo. The frontend heavily utilizes:
- **Tailwind `clsx` and `tailwind-merge`** for dynamic component states.
- **Transitions over static rendering**: Almost all elements have `transition-all duration-300` up to `500` and use `scale-95` / `scale-110` to feel tactile.
- **Glassmorphism**: Achieved with `bg-white/80 backdrop-blur-xl`.
- **Neo-minimalism/Bento**: UI layout components are split into highly rounded panels with sharp drop shadows or thick outlines where appropriate to assist manual tap targets on phones.

---

## 🚀 Next Steps (Phase 4B)
The next AI passing over this repository should immediately transition to resolving **Phase 4B**.

**Objectives for Next Phase:**
1. Setup **IndexedDB** in the frontend (recommend standard wrappers like `idb` or Dexie).
2. Wire `Input.tsx` to push offline transactions to the IDB queue rather than calling the API directly when offline.
3. Create a background sync loop or Auto-Sync function that pops elements from the IDB queue into `POST /api/transactions` once `useOnlineStatus` reports truth.
4. Provide a queue viewing screen for operators to see pending syncs.

*Read `Addendum.md` to ensure minimum testing, security validations, and response constraints govern your execution.*
