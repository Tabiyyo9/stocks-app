# Universal Implementation Governance Addendum (AI Builder / Dev Handoff) — **ControlStock**

> Dokumen ini adalah **addendum aturan implementasi** untuk project **ControlStock (Production Material Control System)**.  
> Tujuannya: memastikan hasil implementasi dari AI builder / developer **rapi, bisa diuji, dan aman**, tanpa mengubah task list utama yang sudah disepakati.

---

## Cara Pakai (Singkat)

1. **Jangan ubah task list utama** ControlStock.
2. Lampirkan dokumen ini sebagai **aturan tambahan**.
3. Gunakan **Project-Specific Overrides** di bawah sebagai acuan final.
4. Terapkan aturan ini ke **setiap fase/task**.

---

## Project-Specific Overrides (ControlStock)

- **Project Name:** `ControlStock (Production Material Control System)`
- **Source of Truth Documents:**  
  - `ControlStock_MasterPlan_ExecutionSpec_Antigravity.md`  
  - `ControlStock_PRD_v2.docx`  
  - Wireframe mobile/admin yang sudah disepakati
- **Do not rename (schema/endpoints/entities):**  
  - Tables: `users`, `materials`, `stocks`, `transactions`, `audit_logs`  
  - Core endpoints: `POST /api/transactions`, `GET /api/stocks`, `GET /api/admin/alerts`, `GET /api/transactions/me`, `GET /api/bot/summary`
  - Core fields/entities: `client_txn_id`, `offline_timestamp`, `shift`, `trx_type`, `stock_produksi`, `lead_time_days`
- **Auth Strategy (final):** `Supabase Auth (JWT) + backend role/plant authorization`
- **Primary Database:** `PostgreSQL (Supabase) via Drizzle ORM`
- **Sensitive Endpoints:**  
  - Auth / login endpoints
  - `POST /api/transactions`
  - Admin endpoints (`/api/admin/*`)
  - Bot endpoint `GET /api/bot/summary`
  - Restock-related operations (if implemented in current phase)

### ControlStock-Specific Business Rules (Final)
- **Withdrawal berbasis kemasan fisik** (bukan gram/tetes). Operator input jumlah kemasan.
- **Shift dihitung otomatis di backend** (server-side), operator tidak input shift manual.
- **Idempotency wajib** untuk transaksi menggunakan `client_txn_id` (hindari double deduct saat retry/offline sync).
- **Stock mutation harus atomic** dan mencegah stok minus.
- **CS User hanya boleh akses data sesuai plant-nya** (plant isolation).
- **Bot endpoint** harus dilindungi API key header: `X-Bot-Api-Key`.

---

## Global Rules (Wajib untuk Semua Fase)

- Ikuti dokumen spesifikasi ControlStock sebagai **source of truth**.
- **Jangan rename** endpoint, tabel, field, route, atau entity tanpa konfirmasi eksplisit.
- Backend/server harus **enforce business rules** (frontend/UI tidak dianggap trusted).
- Semua input dari user/client harus dianggap **untrusted** dan divalidasi.
- Gunakan akses database yang aman (**ORM / parameterized queries**) — jangan menyusun SQL dari input user secara langsung.
- Terapkan **auth & authorization** untuk endpoint yang memerlukan proteksi.
- Tampilkan error yang aman (tanpa membocorkan secret, token, stack trace, atau detail DB internal).
- Berikan hasil implementasi secara **inkremental** (per fase/per task), jangan ubah terlalu banyak hal sekaligus tanpa laporan.
- Sertakan **ringkasan perubahan** dan **status pengujian** di akhir tiap fase.

---

## Definition of Done (DoD) per Fase

Sebuah fase dianggap **selesai** jika memenuhi semua poin berikut:

1. Semua task di fase tersebut terimplementasi sesuai scope.
2. Build/dev server dapat dijalankan (sesuai konteks fase).
3. Fitur/endpoint utama fase dapat didemokan.
4. Ada testing minimum untuk logic/endpoint yang dibuat.
5. Security checks dasar diterapkan (validation + auth/authz + safe errors).
6. Tersedia laporan singkat:
   - apa yang dikerjakan
   - file yang berubah
   - test yang dijalankan + hasil
   - kendala / asumsi / next step

---

## Minimum Testing Rules (Universal) — Disesuaikan untuk ControlStock

Gunakan aturan minimum ini untuk semua endpoint/logic penting.

### A. Unit Test (jika relevan)
Minimal untuk:
- kalkulasi shift otomatis (Shift 1/2/3)
- kalkulasi threshold alert (safety stock / critical logic)
- validator payload transaksi (qty, material_id, trx_type, client_txn_id)
- helper idempotency / duplicate detection
- mapper masterdata (Excel -> schema fields)

### B. API / Integration Test (untuk backend endpoint)
Minimal mencakup:
- **success case**
- **invalid input case**
- **unauthorized / forbidden case**
- **edge case** sesuai fitur:
  - insufficient stock
  - duplicate `client_txn_id`
  - plant mismatch access
  - item/material tidak ditemukan
  - bot endpoint wrong/missing API key

### C. UI / Interaction Check (untuk frontend)
Minimal mencakup:
- halaman/komponen utama bisa render
- loading state / empty state / error state dasar
- submit action utama berjalan (happy path)
- error feedback tampil ke user
- (untuk PWA mobile) indikator online/offline tampil sesuai state dasar

> Catatan: Tidak semua fase butuh semua jenis test secara penuh.  
> Tapi setiap fase harus punya **bukti pengujian yang relevan**.

---

## Minimum Security Rules (Universal) — Disesuaikan untuk ControlStock

Terapkan minimum berikut pada semua fitur yang menyentuh API, data, atau auth.

### 1) Input Validation
- Validasi `body`, `query`, dan `params`
- Validasi tipe data, required fields, enum, range, panjang string
- Tolak payload yang tidak sesuai kontrak
- Validasi transaksi:
  - `qty > 0`
  - `client_txn_id` format valid
  - `trx_type` hanya nilai yang diizinkan
  - `material_id` valid

### 2) Authentication & Authorization
- Verifikasi JWT Supabase di backend/server
- Cek role (`admin`, `cs_user`) untuk endpoint sensitif
- Terapkan **plant isolation** untuk `cs_user`
- Jangan percaya role/plant dari body request frontend jika bertentangan dengan token/profile

### 3) Database Safety
- Gunakan Drizzle ORM / parameterized queries
- Tambahkan constraint penting (unique, FK, check) bila relevan
- Jangan tampilkan error DB mentah ke client
- Utamakan constraint/guard untuk integritas transaksi stok, misalnya:
  - unique `client_txn_id`
  - FK material/user
  - check/no-negative-stock guard (app logic + DB constraint jika tersedia)

### 4) Error Handling
- Gunakan status code yang tepat (`400/401/403/404/409/422/500` sesuai kasus)
- Pesan error aman dan konsisten
- Jangan log secret/token/password/API key
- Error transaksi harus jelas tapi tidak membocorkan detail internal DB

### 5) Abuse Protection (jika relevan)
- Rate limit untuk endpoint sensitif:
  - auth/login
  - bot endpoint `/api/bot/summary`
  - endpoint transaksi jika perlu
- Batasi ukuran request
- CORS disesuaikan (jangan terlalu longgar untuk production)
- Gunakan security middleware dasar (mis. headers/helmet) jika sudah masuk scope fase

---

## Output Format yang Harus Dikembalikan per Fase

Minta implementor / AI builder selalu mengembalikan format ringkas berikut:

### Phase Report
1. **What was implemented**
2. **Files changed**
3. **How to run / test**
4. **Tests added**
5. **Test results**
6. **Security checks added**
7. **Known limitations / assumptions**
8. **Next recommended step**

---

## Focus Checklist per Fase (ControlStock)

> Mengikuti task list utama ControlStock tanpa mengubah scope.

### Fase 1 — Setup & Initialization
- **Goal:** Menyediakan fondasi frontend PWA + backend API + koneksi DB/ORM yang siap dipakai fase berikutnya.
- **In Scope:**
  - Inisialisasi frontend (Vite + React + TS + Tailwind)
  - Setup PWA plugin frontend
  - Inisialisasi backend (Node.js + Express + TS)
  - Setup Drizzle ORM & koneksi Supabase
- **Out of Scope:**
  - Business logic transaksi
  - Endpoint auth & data
  - UI halaman fitur
- **Testing Focus:**
  - smoke test frontend dev server
  - smoke test backend server start
  - config load test (`.env`, Drizzle config)
- **Security Focus:**
  - `.env` template dipakai untuk secret (jangan hardcode)
  - CORS + JSON middleware dasar
  - jangan expose secret di repo/log
- **Demo Proof:**
  - Struktur folder frontend/backend
  - `vite.config` dengan PWA plugin
  - `backend/src/index.ts` berjalan
  - `drizzle.config.ts` + `schema.ts` (jika sudah termasuk setup schema)

---

### Fase 2 — Backend Core & Auth
- **Goal:** Menyediakan schema inti, autentikasi, authorization, dan endpoint data master/stocks.
- **In Scope:**
  - Skema database (`users`, `materials`, `stocks`, `transactions`) + `audit_logs` jika sudah disepakati
  - Login & JWT middleware (role + plant isolation)
  - Endpoint master data (categories, lines, variants, materials)
  - Endpoint stocks (CRUD/query sesuai scope task)
- **Out of Scope:**
  - Atomic transaction engine final
  - Offline sync frontend
  - Admin dashboard UI penuh
- **Testing Focus:**
  - login success/fail
  - JWT middleware unauthorized/invalid token
  - role/plant isolation tests
  - master/stocks endpoint authz + validation tests
- **Security Focus:**
  - JWT verify di backend
  - role-based access control
  - plant isolation
  - input validation query/params/body
- **Demo Proof:**
  - migration/schema berjalan
  - auth middleware aktif
  - endpoint master/stocks bisa dipanggil dengan token valid

---

### Fase 3 — Transaction Engine
- **Goal:** Membangun engine transaksi stok yang atomic, aman, dan tahan retry/offline replay.
- **In Scope:**
  - Endpoint input transaksi
  - Atomic stock mutation (locking / anti race condition)
  - Logic kalkulasi shift otomatis
  - Idempotensi (`client_txn_id`)
- **Out of Scope:**
  - Offline queue UI (itu fase 4)
  - Dashboard admin analytics
- **Testing Focus:**
  - transaksi sukses
  - insufficient stock
  - duplicate `client_txn_id`
  - invalid payload
  - unauthorized/forbidden
  - concurrent transaction basic test (same stock)
- **Security Focus:**
  - authz terhadap material/plant
  - validation ketat untuk qty/trx_type/material_id
  - safe error messages (tanpa stack trace)
  - audit logging untuk aksi penting
- **Demo Proof:**
  - contoh request/response transaksi
  - bukti stok berkurang/bertambah dengan benar
  - bukti duplicate request tidak double deduct

---

### Fase 4 — Mobile PWA (CS User)
- **Goal:** Menyediakan UI mobile-first untuk operator termasuk offline queue & auto-sync.
- **In Scope:**
  - UI shell (bottom nav, header, connection badge)
  - Home (quick stats, shortcuts)
  - Input transaksi (cascading dropdown)
  - Offline queue (IndexedDB) & auto-sync
  - Riwayat & antrean offline
- **Out of Scope:**
  - Admin dashboard
  - Bot integration
- **Testing Focus:**
  - render halaman utama
  - flow input transaksi happy path
  - offline queue add
  - retry/sync success
  - failed sync state tampil
- **Security Focus:**
  - frontend tidak bypass auth flow
  - token handling aman di client (no unsafe logging)
  - jangan cache endpoint sensitif secara sembarangan di PWA strategy
- **Demo Proof:**
  - mobile navigation berfungsi
  - connection badge online/offline
  - queue pending/synced/failed terlihat

---

### Fase 5 — Admin Dashboard (Web / Desktop)
- **Goal:** Menyediakan antarmuka admin untuk monitoring KPI, alerts, restock, dan logbook.
- **In Scope:**
  - UI shell admin (sidebar/layout)
  - Dashboard (KPI cards, charts)
  - Alerts (PO lifecycle sesuai task list)
  - Restock & logbook
- **Out of Scope:**
  - Bot integration runtime
- **Testing Focus:**
  - admin-only route access
  - data fetching dashboard/alerts/logbook
  - empty/error/loading states
  - restock action flow (jika endpoint sudah tersedia)
- **Security Focus:**
  - admin authorization wajib
  - filter data sesuai hak akses
  - safe export/log handling jika ada
- **Demo Proof:**
  - halaman admin render
  - alerts tampil dengan status
  - logbook/restock flow demo dasar

---

### Fase 6 — Bot Integration
- **Goal:** Menyediakan endpoint ringkas & aman untuk dibaca bot eksternal (WhatsApp/n8n/agent).
- **In Scope:**
  - Endpoint `GET /api/bot/summary` (API key protected)
- **Out of Scope:**
  - Workflow n8n/WhatsApp runtime penuh (kecuali memang diminta terpisah)
- **Testing Focus:**
  - success case dengan API key valid
  - unauthorized / wrong key
  - response shape contract test
  - rate limit/basic abuse test
- **Security Focus:**
  - header `X-Bot-Api-Key`
  - rate limit endpoint bot
  - minimal data exposure (jangan leak field sensitif)
- **Demo Proof:**
  - contoh response bot summary
  - bukti request tanpa key ditolak
