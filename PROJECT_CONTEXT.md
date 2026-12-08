# CampusLoop — Project Context

> **Tagline:** One Campus. Shared Resources. Smarter Exchanges.  
> **Event:** HACKVERSE 2026 – Mini Hackathon (Theme: Smart Campus)

---

## 1. Project Concept

**CampusLoop** is a student-to-student campus resource exchange platform. Seniors and fellow students can list unused college items — textbooks, scientific calculators, mini drafters, lab coats, electronics kits, stationery, and study notes — for **FREE** or at affordable student prices, while other students across campus can discover and request them.

---

## 2. Technology Stack

### Current (Phases 1, 1.5, 2, UI/UX Redesign & Phase 3 Smart Search — Implemented)
- **Frontend:** React 19 + TypeScript (`strict: true`), Vite 6 (with `/api` dev proxy), Tailwind CSS v4, React Router DOM v7, Lucide React
- **Backend:** Plain JavaScript (ESM), Node.js + Express 5 (`cors`), built-in `node:sqlite` (`DatabaseSync` on Node `v26.4.0`), official `@google/genai` SDK (`gemini-2.5-flash` + `backend/.env` loader)

### Planned (Future Phases — Not Yet Implemented)
- **Phase 4:** Live `GEMINI_API_KEY` verification & final hackathon demo prep

---

## 3. Phase Plan & Status

| Phase | Scope | Status |
| --- | --- | --- |
| **Phase 1** | Project foundation + complete responsive frontend with clearly labelled in-memory mock data and async service contracts | **Completed** |
| **Phase 1.5** | UI polish, 6 bespoke local SVG product visuals for featured listings, upgraded `ImageFallback` tiles, `ListingCard` & `Marketplace` hierarchy, and 2-column desktop Hero showcase | **Completed** |
| **Phase 2** | Node.js + Express backend + SQLite persistence (`/backend`) + swapping mock services for HTTP `fetch` calls | **Completed** |
| **UI/UX Redesign** | Midnight Aurora identity, 7-section Landing with a layered 3D `HeroVisual`, route-aware animated atmosphere, and unified app styling | **Completed** |
| **Phase 3** | Google Gemini API Smart AI Search (`POST /api/search/smart`, strict JSON validation, SQLite query & fallback) + 3D/floating visual polish across all pages | **Implemented (Fallback verified; live API key missing on disk)** |
| **Phase 4** | End-to-end QA, polish, and hackathon demo preparation | **Pending** |

---

## 4. Exact Folder Structure

```text
CampusLoop/
├── .gitignore                        # Excludes backend/.env, runtime SQLite *.db files, node_modules, dist
├── PROJECT_CONTEXT.md
├── HACKVERSE_HANDOFF.md
├── backend/
│   ├── .env.example                  # Template for GEMINI_API_KEY and PORT
│   ├── package.json                  # Plain ESM ("type": "module"), start, dev (node --watch), reset-db, smoke-test
│   ├── README.md
│   ├── data/
│   │   └── campusloop.db             # SQLite database created/seeded at runtime
│   ├── scripts/
│   │   └── smoke-test.js             # Pure Node fetch API verification suite
│   └── src/
│       ├── server.js                 # Express app, CORS (localhost:5173), JSON limit, /api routes, error handler (port 3001)
│       ├── db/
│       │   ├── connection.js         # node:sqlite DatabaseSync, PRAGMA foreign_keys=ON, runInTransaction helper
│       │   ├── schema.js             # CREATE TABLE/INDEX IF NOT EXISTS
│       │   ├── seed.js               # Idempotent startup seeding inside transaction
│       │   ├── seedData.js           # Deterministic seed data converted from frontend mock data
│       │   └── reset.js              # Deletes DB files and reseeds cleanly
│       ├── lib/
│       │   ├── env.js                # Zero-dependency backend/.env loader
│       │   ├── errors.js             # AppError + 400/404/409 helpers
│       │   ├── geminiSearch.js       # Gemini intent extraction, strict filter validation & fallback parser
│       │   └── validate.js           # Input validation rules matching frontend constraints
│       └── routes/
│           ├── users.js
│           ├── categories.js
│           ├── listings.js
│           ├── requests.js
│           └── search.js             # POST /api/search/smart (SQLite query from validated filters)
└── frontend/
    ├── index.html                    # Loads Plus Jakarta Sans and Space Grotesk & mounts #root
    ├── package.json
    ├── tsconfig.json
    ├── tsconfig.app.json
    ├── tsconfig.node.json
    ├── vite.config.ts                # Proxies /api -> http://localhost:3001
    ├── public/
    │   ├── favicon.svg
    │   └── images/                   # 6 local SVG product visuals for featured mock listings
    │       ├── arduino-kit.svg
    │       ├── calculator-casio.svg
    │       ├── handwritten-notes.svg
    │       ├── lab-coat.svg
    │       ├── mini-drafter.svg
    │       └── textbook-math.svg
    └── src/
        ├── App.tsx                   # ErrorBoundary, ToastProvider, AppProvider, BrowserRouter & 8 routes
        ├── main.tsx
        ├── index.css                 # Midnight Aurora design tokens, shared motion styles & base styles
        ├── vite-env.d.ts
        ├── types/
        │   └── index.ts              # User, Category, Listing, ExchangeRequest, filters, CreateListingInput
        ├── lib/
        │   ├── cn.ts                 # Classname join helper
        │   └── format.ts             # ₹ currency formatter, relative dates, initials
        ├── data/                     # Original Phase 1 mock data (kept in place, unused by services in Phase 2)
        │   ├── categories.ts         # 8 campus categories
        │   ├── mockUsers.ts          # 6 mock students (current user: user-1, Aarav Sharma)
        │   ├── mockListings.ts       # 21 realistic campus items (8 FREE, 13 paid)
        │   └── mockRequests.ts       # 7 incoming & outgoing exchange requests
        ├── services/                 # HTTP fetch client + async service adapters calling /api/*
        │   ├── apiClient.ts
        │   ├── listingService.ts
        │   ├── requestService.ts
        │   └── userService.ts
        ├── context/
        │   └── AppContext.tsx        # In-memory state via useReducer + async action dispatchers
        ├── hooks/
        │   ├── useDebounce.ts
        │   └── useToast.ts
        ├── layouts/
        │   └── AppLayout.tsx         # Navbar + Outlet + Footer + MobileNav + scroll-to-top
        ├── components/
        │   ├── ui/
        │   │   ├── Badge.tsx
        │   │   ├── Button.tsx
        │   │   ├── CampusObjects3D.tsx # 3D-shaded BookStack, Calculator, Notebook, ResourceBox & SoftOrb SVGs
        │   │   ├── EmptyState.tsx
        │   │   ├── ErrorBoundary.tsx
        │   │   ├── Input.tsx         # Input & Textarea
        │   │   ├── Modal.tsx
        │   │   ├── Select.tsx
        │   │   ├── Skeleton.tsx      # Skeleton & ListingCardSkeleton
        │   │   ├── Tabs.tsx
        │   │   └── Toast.tsx
        │   ├── layout/
        │   │   ├── AmbientBackdrop.tsx # Page-aware animated lighting, floating 3D objects & particles
        │   │   ├── Footer.tsx
        │   │   ├── MobileNav.tsx
        │   │   ├── Navbar.tsx
        │   │   └── PageHeroDecor.tsx # Page-tailored floating campus decor badges
        │   └── listings/
        │       ├── CategoryChips.tsx
        │       ├── HeroVisual.tsx    # Responsive 3D resource scene with independent floats & desktop parallax
        │       ├── ImageFallback.tsx # Category-tinted Lucide tile + <img> onError fallback
        │       ├── ListingCard.tsx
        │       ├── ListingFilters.tsx # Desktop filter panel & mobile slide-up drawer
        │       └── ListingGrid.tsx
        └── pages/
            ├── Landing.tsx
            ├── Marketplace.tsx
            ├── ProductDetails.tsx
            ├── AddListing.tsx
            ├── Profile.tsx
            ├── MyListings.tsx
            ├── Requests.tsx
            └── NotFound.tsx
```

---

## 5. Routes & Page Responsibilities

| Route | Page Component | Purpose |
| --- | --- | --- |
| `/` | `Landing` | 7-section homepage: Hero (`"Your Campus. Your Community. Your Resources."`) with 3D `HeroVisual` (books, backpack, calculator, notebook, stationery & resource cards), How CampusLoop Works (`Discover`, `Request`, `Exchange`), Featured Resources + category chips, Free Resources, Why CampusLoop, Campus Impact (real DB totals only), and Final CTA. |
| `/marketplace` | `Marketplace` | Sticky debounced search bar, interactive `Smart AI Search` (`POST /api/search/smart` with extracted filter chips & fallback notice), category chips, desktop filter sidebar + mobile slide-up filter drawer, active filter chips, skeleton state, empty state. |
| `/listing/:id` | `ProductDetails` | Full listing detail view, `ImageFallback`, seller summary card, "Request this item" modal workflow (disabled with reason if own listing, already requested, or exchanged), related category items, and friendly invalid-ID not-found state. |
| `/add` | `AddListing` | Single-page listing form with FREE/For Sale toggle (price input shown only when selling), inline validation, optional image URL, muted non-interactive Phase 3 AI hint, and live desktop `ListingCard` preview. |
| `/profile` | `Profile` | Current mock student profile (`Aarav Sharma`), demo-data badge, live summary stats (active listings, given free, requests received/sent), and active listings grid. |
| `/my-listings` | `MyListings` | `Active` and `Exchanged` tabs with counts, request counts per item, `Mark as Exchanged` action, and `Delete` action with confirmation modal. |
| `/requests` | `Requests` | `Incoming` (`Accept` / `Decline` on pending) and `Outgoing` (`Cancel request` on pending) tabs with live counts, status badges, and linked items. |
| `*` | `NotFound` | Clean 404 screen with navigation back to `/` and `/marketplace`. |

---

## 6. Type Definitions Summary (`frontend/src/types/index.ts`)

- `User`: `id`, `name`, `branch`, `year`, `collegeLabel`, `avatarColor`, `joinedAt`
- `Category`: `id`, `name`, `slug`, `description`, `iconName`
- `Listing`: `id`, `title`, `description`, `categoryId`, `condition` (`New | Like New | Good | Fair`), `listingType` (`free | sale`), `price`, `sellerId`, `branch`, `semesterRelevance`, `createdAt`, `status` (`available | requested | exchanged`), `imageUrl?`
- `ExchangeRequest`: `id`, `listingId`, `requesterId`, `ownerId`, `message`, `status` (`pending | accepted | declined`), `createdAt`

---

## 7. Services Layer & Backend API Mapping

UI components and pages **never** import `src/data/*` directly. All data access passes through `frontend/src/services/apiClient.ts` (prefix `/api`, JSON parsing, friendly server-error/offline messages) and:

| Service Method | Backend Endpoint |
| --- | --- |
| `listingService.getCategories()` | `GET /api/categories` |
| `listingService.getListings(filters?)` | `GET /api/listings` (supports `q`, `category`, `type`, `minPrice`, `maxPrice`, `condition`, `branch`, `sellerId`, `status`, `sort`) |
| `listingService.getListingById(id)` | `GET /api/listings/:id` (`null` on 404) |
| `listingService.createListing(input, sellerId)` | `POST /api/listings` (`201`) |
| `listingService.updateListingStatus(id, status)` | `PATCH /api/listings/:id/status` |
| `listingService.deleteListing(id)` | `DELETE /api/listings/:id` (`204`, cascades requests) |
| `listingService.smartSearch(query)` | `POST /api/search/smart` (`200`, Gemini/fallback intent + SQLite query) |
| `requestService.getRequests()` | `GET /api/requests` |
| `requestService.createRequest(input)` | `POST /api/requests` (`201`, transactional) |
| `requestService.updateRequestStatus(id, status)` | `PATCH /api/requests/:id/status` (`accepted` \| `declined`) |
| `requestService.cancelRequest(id)` | `DELETE /api/requests/:id` (`204`, pending only) |
| `userService.getUsers()` | `GET /api/users` |
| `userService.getCurrentUser()` | `GET /api/users/current` |

### SQLite Database Schema (`backend/data/campusloop.db`)
- `users(id PK, name, branch, year, college_label, avatar_color, joined_at)`
- `categories(id PK, name, slug UNIQUE, description, icon_name)`
- `listings(id PK, title, description, category_id FK, condition CHECK, listing_type CHECK, price INTEGER CHECK, seller_id FK, branch, semester_relevance, created_at, status CHECK, image_url)`
- `requests(id PK, listing_id FK ON DELETE CASCADE, requester_id FK, owner_id FK, message, status CHECK, created_at)`
- Indexes on `listings(category_id, seller_id, status, created_at)` and `requests(listing_id, requester_id, owner_id, status)`.

---

## 8. Design System Tokens & Rules

Defined centrally in `frontend/src/index.css` via Tailwind v4 `@theme` (with `prefers-reduced-motion` support for all CSS animations):

- **Midnight Aurora palette:** Midnight Navy `#18243A`, Deep Indigo `#252B50`, Electric Lavender `#8B7CF6`, Soft Lavender `#C9BFFF`, Mint `#B7E4D1`, Lavender Mist `#F0EDFF`, Graphite `#252A35`, and Soft Gold `#F4C76B`.
- **Surfaces & borders:** `--color-bg` (`#F6F7FC`), `--color-surface` (`#FFFFFF`), `--color-surface-subtle` (`#F0EDFF`), `--color-surface-warm` (`#F8F8FD`), and `--color-border` (`#E2E4F0`) provide light content surfaces against dark navy shell elements.
- **Primary Accent:** `--color-accent` (`#8B7CF6`) with `--color-accent-hover` (`#6858D8`); lavender is primary, mint supports positive/free states, and gold remains limited to status/validation.
- **FREE Accent (Exclusive):** `--color-free` (`#23664E`), `--color-free-bg` (`#E8F7F0`), and `--color-free-border` (`#B7E4D1`) — used for FREE badges and indicators.
- **Typography:** `Plus Jakarta Sans` for body text and `Space Grotesk` for display headings, loaded in `frontend/index.html`.
- **Images:** Top 6 featured mock listings (`lst-101`..`lst-105`, `lst-109`) use palette-matched local editorial SVG product visuals under `frontend/public/images/`. Remaining listings and blank-URL user listings use `ImageFallback`, which renders category-tinted Lucide icon tiles without external image dependencies.
- **Motion:** `AmbientBackdrop` renders route-specific, continuously animated academic objects, drifting light, particles, and depth layers across every route. The landing resource scene has independently timed floating objects and desktop pointer parallax; marketplace cards use staggered entrance, hover lift, and pointer-driven 3D tilt. `prefers-reduced-motion` disables continuous motion and parallax transforms.

---

## 9. Real vs. Demo & Known Limitations

- **Real persistence:** Users, categories, listings, and exchange requests are stored in SQLite (`backend/data/campusloop.db`) and served by Express on port `3001`. Creating, requesting, accepting, declining, cancelling, marking exchanged, and deleting persist across backend restarts and browser reloads.
- **No authentication:** Current user is fixed to seeded `user-1` (`Aarav Sharma`).
- **Smart AI Search status:** `POST /api/search/smart` and its frontend toggle are implemented and verified in SQLite fallback mode (`mode: "fallback"`). Live Gemini API calls (`mode: "gemini"`) were **not yet verified** because `backend/.env` did not exist on disk during implementation; add `GEMINI_API_KEY=...` to `backend/.env` (see `backend/.env.example`) and restart the backend to enable live Gemini inference.
- **API key security:** `GEMINI_API_KEY` is read exclusively by `backend/src/lib/env.js` and `backend/src/lib/geminiSearch.js`, never exposed in `frontend/`.
- **SQLite driver note:** `better-sqlite3` failed to build on Node `v26.4.0` (no prebuilt Windows binary / Visual Studio C++ toolchain), so the backend uses Node's built-in `node:sqlite` (`DatabaseSync`) with zero native addon issues.
- **Unused Phase 1 mock folder:** `frontend/src/data/*` remains in place untouched as reference data; no component, page, or service imports it.
- **Demo labeling:** Visible unobtrusive notices appear in the `Footer` and `Profile` page noting demo data is stored in a local SQLite database.

---

## 10. How to Install & Run

From the repository root (`CampusLoop/`):

```bash
# Install dependencies (first time only)
npm --prefix backend install
npm --prefix frontend install

# Terminal 1 — Start Express + SQLite backend (port 3001)
npm --prefix backend run dev

# Terminal 2 — Start Vite frontend dev server (port 5173, proxies /api -> 3001)
npm --prefix frontend run dev

# Optional: Reset & reseed SQLite database
npm --prefix backend run reset-db

# Optional: Run backend API smoke tests (while backend is running)
npm --prefix backend run smoke-test

# Typecheck and build frontend production bundle
npm --prefix frontend run build
```

---

## 11. Key Decisions & Engineering Rules

- **Backend as single source of truth (`AppContext` sync):** After any mutation (`addListing`, `markListingAsExchanged`, `deleteListing`, `createExchangeRequest`, `respondToRequest`, `cancelExchangeRequest`), `AppContext` re-syncs listings and requests from the backend so UI state never diverges from SQLite side effects.
- **Business rules enforced in SQLite transactions:**
  - `POST /api/requests` validates listing exists (`404`), requester exists (`400`), requester ≠ owner (`400`), listing is `available` (`409`), and no active `pending`/`accepted` duplicate exists (`409`); derives `ownerId` server-side; inserts `pending` request and sets listing to `requested` atomically.
  - `PATCH /api/requests/:id/status` requires `pending` (`409` otherwise). `accepted` auto-declines other `pending` requests for that listing and keeps listing `requested`. `declined` reverts listing to `available` if no `pending`/`accepted` request remains (unless `exchanged`).
  - `DELETE /api/requests/:id` cancels `pending` requests only (`409` otherwise) and applies the same listing-status revert rule.
  - `PATCH /api/listings/:id/status` allows `available`/`requested` -> `exchanged` and rejects nonsensical transitions (like reverting `exchanged`) with `409`.
- **Rule for future phases — Do not rewrite working code unnecessarily:** Extend existing services, routes, and components in place rather than rebuilding working layers.

---

## 12. Next Steps (Phase 4 — Live Gemini Key Verification & Demo Prep)

1. Place your real `GEMINI_API_KEY=...` in `backend/.env` and restart `npm --prefix backend run dev` (startup log should read `gemini:configured`).
2. Test `"I need a calculator for Mechanical Engineering under 300 rupees"` in `Smart AI Search` on `/marketplace` and confirm `Gemini Smart Search` badge (`mode: "gemini"`) returns real SQLite matches.
3. Run final rehearsal and demo prep.
