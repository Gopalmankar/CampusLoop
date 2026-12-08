 # CampusLoop — HACKVERSE 2026 Handoff

**Tagline:** One Campus. Shared Resources. Smarter Exchanges.  
**Theme:** Smart Campus (HACKVERSE 2026 – Mini Hackathon)

---

## Phase Status
- **Phase 1 (Frontend & UI Foundation):** Completed
- **Phase 1.5 (UI Polish & Local Featured SVG Visuals):** Completed
- **Phase 2 (Express + SQLite Persistence & Integration):** Completed
- **UI/UX Redesign (Midnight Aurora Palette, 7-Section Homepage & Responsive 3D `HeroVisual`):** Completed
- **Phase 3 (Official `@google/genai` Smart AI Search + Full-App 3D Visuals):** Implemented (`POST /api/search/smart` + SQLite fallback verified; live Gemini calls pending `backend/.env` on disk)
- **Phase 4 (Live Key Verification & Demo Prep):** Pending

---

## Quick Start (Two Terminals)

```bash
# 1. Install dependencies (if not already installed)
npm --prefix backend install
npm --prefix frontend install

# 2. Terminal 1 — Backend API (http://localhost:3001)
npm --prefix backend run dev

# 3. Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
npm --prefix frontend run dev
```

### Demo & QA Utilities
```bash
# Delete SQLite DB and reseed initial 6 users, 8 categories, 21 listings, 7 requests
npm --prefix backend run reset-db

# Run HTTP smoke-test suite against running backend on port 3001
npm --prefix backend run smoke-test

# Typecheck & build frontend production bundle
npm --prefix frontend run build
```

---

## Architecture & Database Summary
- **Backend:** Plain ESM JavaScript (`Node >= 22.5`, tested on Node `v26.4.0`), `express`, `cors`, and built-in `node:sqlite` (`DatabaseSync` with `PRAGMA foreign_keys = ON`).
- **Database file:** `backend/data/campusloop.db` (auto-created and idempotently seeded on startup inside one transaction).
- **Tables:**
  - `users`: 6 seeded students (`user-1` Aarav Sharma is the fixed active user)
  - `categories`: 8 campus categories (`cat-textbooks` .. `cat-other`)
  - `listings`: 21 seeded listings (8 `free` with `price = 0`, 13 `sale` with `price > 0`, 6 featuring local `/images/*.svg` visuals)
  - `requests`: 7 seeded incoming/outgoing exchange requests (`ON DELETE CASCADE` from `listings`)

---

## REST API Endpoints (`/api`)

| Method & Path | Purpose & Key Rules | Status Codes |
| --- | --- | --- |
| `GET /api/health` | Health check (`{ status: "ok" }`) | `200` |
| `GET /api/users` | All seeded users (camelCase JSON) | `200` |
| `GET /api/users/current` | Fixed current student (`user-1`) | `200`, `404` |
| `GET /api/categories` | All 8 categories | `200` |
| `GET /api/listings` | Filter (`q`, `category`, `type`, `minPrice`, `maxPrice`, `condition`, `branch`, `sellerId`, `status`) & sort (`newest`, `price-asc`, `price-desc`, `free-first`) | `200` |
| `GET /api/listings/:id` | Single listing | `200`, `404` |
| `POST /api/listings` | Create listing (`available`), validates title/desc/category/seller/price | `201`, `400` |
| `PATCH /api/listings/:id/status` | Mark `exchanged`; rejects invalid/post-exchanged transitions | `200`, `400`, `404`, `409` |
| `DELETE /api/listings/:id` | Delete listing (cascades requests) | `204`, `404` |
| `GET /api/requests` | List requests newest-first (optional `requesterId`, `ownerId`) | `200` |
| `POST /api/requests` | Atomic create (`pending`) + mark listing `requested`; rejects own listing (`400`), unavailable/duplicate (`409`) | `201`, `400`, `404`, `409` |
| `PATCH /api/requests/:id/status` | `accepted` (auto-declines other pending, listing stays `requested`) or `declined` (reverts listing to `available` if no active interest); pending only | `200`, `400`, `404`, `409` |
| `DELETE /api/requests/:id` | Cancel `pending` request and revert listing to `available` if no active interest | `204`, `404`, `409` |
| `POST /api/search/smart` | Natural-language search intent extraction (Gemini `gemini-2.5-flash` + strict validation + keyword fallback) queried against SQLite | `200`, `400` |

---

## What Is Still Not Real / Known Limitations
- **No authentication:** Fixed current user (`user-1`) — no login, JWT, or sessions.
- **Gemini API key pending on disk:** `backend/.env` was not present on disk during Phase 3 implementation, so live `mode: "gemini"` inference has not been verified yet; the endpoint cleanly runs `mode: "fallback"` against SQLite until `GEMINI_API_KEY` is placed in `backend/.env`.
- **Local-only database:** SQLite file sits in `backend/data/campusloop.db`; `frontend/src/data/*` remains unused in place.
- **Visual system:** Midnight Navy, Deep Indigo, Electric/Soft Lavender, Mint, Lavender Mist, Graphite, and Soft Gold tokens are centralized in `frontend/src/index.css`. The shell uses dark navy surfaces, while marketplace and form content retain readable light surfaces.
- **Motion system:** Every route uses a page-aware animated backdrop with floating academic objects, light and particles. The homepage scene, marketplace listing cards, responsive layouts, and reduced-motion behavior are implemented in the existing frontend CSS/React components. `Space Grotesk` headings pair with `Plus Jakarta Sans` body text.

---

## Phase 4 Next Steps (Live Gemini Verification & Demo Prep)
1. Create `backend/.env` with `GEMINI_API_KEY=<your-key>` (see `backend/.env.example`) and restart `npm --prefix backend run dev`.
2. Run a natural-language query in Marketplace `Smart AI Search` and verify `Gemini Smart Search` (`mode: "gemini"`) returns real SQLite matches.
