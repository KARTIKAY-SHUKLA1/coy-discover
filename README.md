# Coy Discover

> A standalone, mobile-first swipe-based discovery experience built as a proposed feature extension for [Coy](https://getcoy.com) — a double-blind mutual-crush platform.

---

## Overview

**Coy Discover** is a take-home assignment submission for the Software Development Engineer Intern role at Coy (Fiquity Technology Pvt Ltd).

It implements a fully functional, production-quality swipe-based discovery module that could realistically sit alongside Coy's existing double-blind crush-matching mechanic. Users swipe through realistic profiles, like or pass anonymously, and are only revealed to each other on a **mutual match** — preserving Coy's core privacy contract on a new surface.

---

## Features

- 🃏 **Swipe experience** — drag gestures (mobile) + buttons (desktop) with spring physics via Framer Motion
- ❤️ **Like / Pass** — smooth card fly-off animations with live LIKE/PASS stamp overlays
- 🔒 **Privacy-first matching** — incoming likes are never revealed; identity unlocks only on mutual like
- 🎉 **Match reveal** — full-screen animated "It's a match!" modal with celebration animations
- 📋 **Matches in Chats** — persistent list of all mutual matches inside the Chats tab
- 🧭 **Four-tab navigation** — Home · Discover · Chats · Profile with active tab highlighting
- 👤 **30+ realistic mock profiles** — Indian college context with photos (randomuser.me CDN), bios, and interests
- 💾 **Persistent backend** — all swipes and matches survive page reloads (SQLite)
- 🧪 **Automated tests** — 58 tests covering privacy invariants, matching logic, and idempotency
- 📱 **Mobile-first, responsive** — works on phone and desktop (max-width 480 px centred column)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict mode) |
| Database | SQLite via `node:sqlite` (Node 22 built-in) |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion 14 |
| Validation | Zod 3 |
| Testing | Vitest 2 |

> **Why `node:sqlite`?** It is the built-in SQLite module shipped with Node 22, requiring zero native compilation and no additional dependencies.

---

## Prerequisites

- **Node.js 22+** (required for `node:sqlite` built-in)
- **npm 9+**

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/KARTIKAY-SHUKLA1/coy-discover.git
cd coy-discover

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# The defaults in .env.example work out of the box — no changes needed.

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Zero manual setup.** The database is created, migrated, and seeded automatically on the first request. No separate migration or seed step is needed for development.

---

## Environment Variables

Copy `.env.example` to `.env` before running the app. Never commit `.env`.

| Variable | Description | Default |
|---|---|---|
| `DB_PATH` | Path to the SQLite database file (created automatically) | `./db/coy.db` |
| `LOGGED_IN_USER_ID` | UUID of the simulated logged-in user | `00000000-0000-4000-8000-000000000000` |
| `NEXT_PUBLIC_APP_NAME` | App name exposed to the browser | `Coy Discover` |

The simulated logged-in user is **Arjun Mehra** (IIT Bombay, BTech CS, Year 3). His UUID is seeded into the database on first run.

---

## Available Scripts

```bash
npm run dev            # Start development server (http://localhost:3000)
npm run build          # Production build
npm run start          # Start production server (run build first)
npm run lint           # ESLint
npm run type-check     # TypeScript type check (no emit)
npm run test           # Run all 58 tests (Vitest)
npm run test:watch     # Vitest in watch mode
npm run db:migrate     # Run migrations manually (auto-runs on dev start)
npm run db:seed        # Re-seed the database manually (idempotent)
```

---

## Database

### Schema

Three tables — all IDs are UUIDs stored as `TEXT`.

```sql
profiles  (id, name, age, college, course, year, bio, interests, avatar_url, created_at)
swipes    (id, swiper_id → profiles, swiped_id → profiles, direction CHECK IN ('like','pass'),
           UNIQUE(swiper_id, swiped_id), CHECK swiper_id != swiped_id)
matches   (id, user1_id → profiles, user2_id → profiles,
           UNIQUE(user1_id, user2_id), CHECK user1_id < user2_id)
```

### Key design decisions

- `CHECK (swiper_id != swiped_id)` — self-swipes rejected at the DB level.
- `CHECK (user1_id < user2_id)` — canonical ordering prevents `(A,B)` and `(B,A)` duplicate rows.
- `BEGIN IMMEDIATE` transactions for match detection + insertion prevent race-condition duplicate matches.
- `ORDER BY RANDOM()` on the feed query prevents order-based inference of incoming likes.

### Manual migration / seed

```bash
npm run db:migrate   # applies db/migrations/001_init.sql (idempotent)
npm run db:seed      # seeds 30 discoverable profiles + logged-in user (idempotent)
```

---

## API Reference

All endpoints are under `/api/`. Authentication is simulated via `LOGGED_IN_USER_ID` in `.env`.

### `GET /api/feed`

Returns a randomised page of profiles the logged-in user has not yet swiped on.

**Query parameters:**

| Param | Type | Default | Description |
|---|---|---|---|
| `limit` | integer 1–50 | `10` | Profiles per page |
| `cursor` | string | — | Last seen profile ID for pagination |

**Response `200`:**
```json
{
  "profiles": [
    {
      "id": "00000000-0000-4000-8000-000000000001",
      "name": "Priya Sharma",
      "age": 21,
      "college": "Delhi University",
      "course": "BSc Economics",
      "year": 2,
      "bio": "Coffee addict. Economics nerd. Looking for someone to debate with.",
      "avatar_url": "https://randomuser.me/api/portraits/women/1.jpg",
      "interests": ["Coffee", "Economics", "Debate", "Travel"]
    }
  ],
  "next_cursor": "00000000-0000-4000-8000-000000000012"
}
```

**Errors:** `400` bad limit · `401` auth not configured · `500` server error

---

### `POST /api/swipe`

Records a like or pass. Detects and creates mutual matches atomically inside a `BEGIN IMMEDIATE` transaction.

**Request body:**
```json
{ "target_id": "00000000-0000-4000-8000-000000000001", "direction": "like" }
```

**Response `200` — no match:**
```json
{ "matched": false }
```

**Response `200` — mutual match created:**
```json
{
  "matched": true,
  "match": {
    "id": "uuid-of-match-record",
    "matched_at": "2026-11-28T12:00:00.000Z",
    "profile": { "id": "...", "name": "Priya Sharma", "age": 21, "..." : "..." }
  }
}
```

**Errors:** `400` validation failure / self-swipe / unknown profile · `401` auth · `500` server error

**Idempotency:** Sending the same swipe twice returns the previously recorded outcome rather than an error. Safe for client retry logic.

---

### `GET /api/matches`

Returns all confirmed mutual matches for the logged-in user, most recent first.

**Response `200`:**
```json
{
  "matches": [
    {
      "id": "uuid-of-match-record",
      "matched_at": "2026-11-28T12:00:00.000Z",
      "profile": { "id": "...", "name": "Priya Sharma", "age": 21, "..." : "..." }
    }
  ]
}
```

**Errors:** `401` auth · `500` server error

---

## Privacy Architecture

The core invariant:

> At no point should any API response, timing difference, or feed ordering reveal that profile X has liked the logged-in user, unless a mutual match exists.

**How it is enforced — six layers:**

1. **SQL query design** — `GET /api/feed` only excludes profiles the logged-in user has *already swiped on* (`WHERE swiper_id = me`). It never joins on incoming likes (`WHERE swiped_id = me`). The mutual-like check inside `recordSwipe` happens inside a transaction and its result is discarded unless a match is created.

2. **TypeScript types** — `ProfileFeedItem` has no `liked_me` field. The comment in `src/types/index.ts` explicitly prohibits adding one. The compiler rejects any accidental addition.

3. **Feed randomisation** — `ORDER BY RANDOM()` on the server prevents order-based inference (e.g. a "liked" profile always appearing first).

4. **Atomic transactions** — match detection + match insertion happen inside `BEGIN IMMEDIATE`. No intermediate state is observable by concurrent requests or by the client.

5. **Uniform responses** — the same `{ matched: false }` response is returned for a pass, a one-sided like, and a repeated swipe. No timing or shape difference leaks intent.

6. **Automated tests** — `tests/api/discover.test.ts` explicitly asserts:
   - Profiles who pre-liked the logged-in user appear in the feed indistinguishably from others.
   - `ProfileFeedItem` objects contain no `liked_me` field.
   - One-sided likes never appear as matches.
   - `GET /api/matches` only reads from the `matches` table, never raw `swipes`.

---

## Project Structure

```
coy-discover/
├── db/
│   ├── migrations/
│   │   └── 001_init.sql          # Schema: profiles, swipes, matches
│   └── .gitkeep                  # db/*.db files are gitignored
├── scripts/
│   ├── migrate.ts                # CLI wrapper for runMigrations()
│   └── seed.ts                   # CLI wrapper for seed()
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── feed/route.ts     # GET /api/feed
│   │   │   ├── swipe/route.ts    # POST /api/swipe
│   │   │   └── matches/route.ts  # GET /api/matches
│   │   ├── discover/page.tsx     # Swipe card stack page
│   │   ├── chats/page.tsx        # Chats + Matches page
│   │   ├── home/page.tsx         # Home page
│   │   ├── profile/page.tsx      # Profile / Settings page
│   │   ├── layout.tsx            # Root layout with BottomNav
│   │   ├── globals.css           # Tailwind + design tokens
│   │   └── not-found.tsx         # 404 page
│   ├── components/
│   │   ├── discover/
│   │   │   ├── CardStack.tsx     # Stacked deck of SwipeCards
│   │   │   ├── SwipeCard.tsx     # Draggable card with Framer Motion
│   │   │   ├── SwipeButtons.tsx  # Like / Pass button controls
│   │   │   ├── MatchModal.tsx    # "It's a match!" celebration modal
│   │   │   ├── CardSkeleton.tsx  # Loading skeleton
│   │   │   ├── EmptyFeed.tsx     # Empty state
│   │   │   └── DiscoverError.tsx # Error state
│   │   ├── chats/
│   │   │   ├── MatchesList.tsx   # Matches list (GET /api/matches)
│   │   │   └── MatchListItem.tsx # Single match row
│   │   └── layout/
│   │       ├── AppHeader.tsx     # Shared page header
│   │       └── BottomNav.tsx     # Four-tab bottom navigation
│   ├── hooks/
│   │   ├── useFeed.ts            # Feed data fetching + pagination
│   │   └── useMatches.ts         # Matches data fetching
│   ├── lib/
│   │   ├── api/
│   │   │   ├── auth.ts           # Simulated auth (LOGGED_IN_USER_ID)
│   │   │   ├── client.ts         # Typed fetch wrappers for API calls
│   │   │   ├── discover.ts       # Business logic: getFeed, recordSwipe, getMatches
│   │   │   └── response.ts       # API response helpers (ok, badRequest, …)
│   │   ├── db/
│   │   │   ├── index.ts          # getDb() — singleton DB connection
│   │   │   ├── migrate.ts        # runMigrations()
│   │   │   ├── sqlite-adapter.ts # node:sqlite wrapper with prepared statement API
│   │   │   └── sqlite-adapter.shim.cjs  # Vitest shim (node:sqlite unavailable in test runner)
│   │   ├── env.ts                # Typed env var accessors
│   │   └── seed.ts               # Idempotent seed: 30 profiles + logged-in user
│   ├── types/
│   │   ├── index.ts              # Shared TypeScript types (ProfileFeedItem, MatchResult, …)
│   │   └── node-sqlite.d.ts      # Type declarations for node:sqlite
│   └── instrumentation.ts        # Next.js hook: auto-migrate + seed on server start
├── tests/
│   ├── api/discover.test.ts      # Feed, swipe, and matches business logic tests
│   ├── db/migrations.test.ts     # Schema and constraint tests
│   └── db/seed.test.ts           # Seed data tests
├── .env.example                  # Environment variable template
├── .gitignore
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## Testing

```bash
npm run test                       # Run all 58 tests
npm run test:watch                 # Watch mode
```

**Test coverage (58 tests across 3 files):**

| File | Tests | Focus |
|---|---|---|
| `tests/db/migrations.test.ts` | 16 | Schema creation, FK constraints, self-swipe guard, duplicate prevention |
| `tests/db/seed.test.ts` | 10 | Profile count, logged-in user identity, interests format, pre-seeded likes |
| `tests/api/discover.test.ts` | 32 | Feed privacy, swipe idempotency, mutual match detection, getMatches privacy |

Privacy-critical assertions:
- Feed profiles with incoming likes are indistinguishable from those without.
- `ProfileFeedItem` contains no `liked_me` field.
- One-sided likes never appear in `GET /api/matches`.
- Pre-seeded incoming likes on the logged-in user do not appear as matches.
- Repeated swipes do not create duplicate match rows.

---

## Design System

Coy's neo-brutalist visual identity, implemented as Tailwind utilities and CSS classes:

| Token | Value |
|---|---|
| Primary pink | `#FF3B7F` |
| Neo-brutalist shadow | `3px 3px 0px #111111` |
| Background | `#FFFFFF` |
| Surface | `#F4F3F8` |
| Lavender accent | `#EDE9FF` |
| App max-width | `480px` centred column |
| Bottom nav height | `68px` |

**Reusable CSS classes:** `.btn-coy` · `.btn-coy-outline` · `.card-coy` · `.card-surface` · `.tab-coy` · `.tab-coy-active` · `.shadow-coy` · `.empty-state`

---

## Known Limitations

| Area | Detail |
|---|---|
| **Messaging** | Chat / messaging is not implemented. The "Say hi" CTA shows a "coming soon" nudge. |
| **Authentication** | Auth is simulated via `LOGGED_IN_USER_ID` in `.env`. Not a production auth system. |
| **Profile photos** | Photos are sourced from the randomuser.me CDN. The app falls back to initials avatars if the CDN is unavailable. |
| **Admirers / Crushes tabs** | These Chats filters show intentional empty states — no one-sided like data is exposed per the privacy contract. |
| **Profile editing** | The Profile page is a visual stub; settings are not persisted. |

---

## Product Context

Coy's existing product is a contact-based crush-list app — no swiping, no photo browsing. **Coy Discover** is a proposed new surface that extends the same privacy-first mechanic to open discovery within a shared campus context, solving Coy's cold-start activation problem for new users who don't yet have a specific person in mind.

The double-blind reveal is preserved exactly: users never know who liked them until they like back, keeping the same psychological safety that makes Coy's core product work.

---

## Author

**Kartikay Shukla** — SDE Intern Candidate  
Take-home assignment for Coy / Fiquity Technology Pvt Ltd

---

## License

This project is submitted as part of a job application and is not licensed for redistribution.
