# Coy Discover

> A standalone, mobile-first swipe-based discovery experience built as a proposed feature extension for [Coy](https://getcoy.com) — a double-blind mutual-crush platform.

---

## Overview

**Coy Discover** is a take-home assignment submission for the Software Development Engineer Intern role at Coy (Fiquity Technology Pvt Ltd).

It implements a fully functional, production-quality swipe-based discovery module that could realistically sit alongside Coy's existing double-blind crush-matching mechanic. Users swipe through realistic profiles, like or pass anonymously, and are only revealed to each other on a **mutual match** — preserving Coy's core privacy contract on a new surface.

---

## Features

- 🃏 **Swipe experience** — drag gestures (mobile) + buttons (desktop) with spring physics
- ❤️ **Like / Pass** — smooth card fly-off animations with live overlay feedback
- 🔒 **Privacy-first matching** — incoming likes are never revealed; identity unlocks only on mutual like
- 🎉 **Match reveal** — full-screen animated "It's a match!" experience
- 📋 **Matches view** — persistent list of all mutual matches
- 👤 **30+ realistic mock profiles** — Indian college/city context with photos, bios, and interests
- 💾 **Persistent backend** — all swipes and matches survive page reloads (SQLite)
- 🧪 **Automated tests** — privacy invariants, matching logic, idempotency
- 📱 **Mobile-first, responsive** — works on phone and desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Database | SQLite via `better-sqlite3` |
| Styling | Tailwind CSS + shadcn/ui |
| Animation | Framer Motion |
| Server state | TanStack Query v5 |
| Validation | Zod |
| Testing | Vitest + Supertest |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/KARTIKAY-SHUKLA1/coy-discover.git
cd coy-discover

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env if needed (defaults work out of the box)

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> The database is created and seeded automatically on first run. No manual setup required.

### Running Tests

```bash
npm run test
```

### Environment Variables

See [`.env.example`](.env.example) for all available configuration options.

| Variable | Description | Default |
|---|---|---|
| `DB_PATH` | Path to the SQLite database file | `./db/coy.db` |
| `LOGGED_IN_USER_ID` | UUID of the simulated logged-in user | *(set in .env.example)* |

---

## API Reference

### `GET /api/feed`
Returns unswiped profiles for the logged-in user. Privacy-safe — never reveals incoming likes.

**Response:**
```json
{ "profiles": [ { "id": "...", "name": "...", "age": 23, "photo_url": "...", "bio": "...", "city": "...", "college": "...", "interests": ["hiking", "music"] } ] }
```

### `POST /api/swipe`
Records a like or pass. Detects and returns mutual matches atomically.

**Request:** `{ "target_id": "uuid", "direction": "like" | "pass" }`

**Response (no match):** `{ "matched": false }`

**Response (match):** `{ "matched": true, "match": { "id": "...", "matched_at": "...", "profile": { ... } } }`

### `GET /api/matches`
Returns all mutual matches for the logged-in user.

---

## Privacy Architecture

The core privacy invariant:

> At no point should any API response, timing difference, or feed ordering reveal that profile X has liked the logged-in user, unless a mutual match exists.

**How it's enforced:**
1. **SQL query design** — `GET /api/feed` never joins on incoming likes; it only excludes already-swiped profiles
2. **TypeScript types** — `ProfileFeedItem` has no `liked_me` field; the compiler rejects any attempt to add one
3. **Feed randomisation** — `ORDER BY RANDOM()` on the server prevents order-based inference
4. **Atomic transactions** — matches are created inside `BEGIN IMMEDIATE` transactions; no intermediate state is observable
5. **Uniform empty state** — the same `[]` response is returned regardless of why the feed is empty
6. **Automated tests** — `feed.test.ts` explicitly asserts that profiles with incoming likes are indistinguishable from those without

---

## Project Structure

```
src/
├── app/
│   ├── discover/        # Swipe card stack
│   ├── matches/         # Matches grid
│   └── api/             # feed · swipe · matches routes
├── components/          # SwipeCard · CardStack · MatchModal · BottomNav · …
├── lib/                 # db · migrate · seed · env
├── types/               # Shared TypeScript types
└── hooks/               # useFeed · useMatches
db/
└── migrations/          # 001_init.sql
tests/
└── api/                 # feed · swipe · matches tests
```

---

## Product Context

Coy's existing product is a contact-based crush-list app — no swiping, no photo browsing. **Coy Discover** is a proposed new surface that extends the same privacy-first mechanic to open discovery within a shared campus or city context, solving Coy's cold-start activation problem for new users who don't yet have a specific crush in mind.

See the [product analysis report](docs/product-analysis.md) for the full research findings, feature recommendations, and implementation rationale.

---

## Author

**Kartikay Shukla** — SDE Intern Candidate  
Take-home assignment for Coy / Fiquity Technology Pvt Ltd

---

## License

This project is submitted as part of a job application and is not licensed for redistribution.
