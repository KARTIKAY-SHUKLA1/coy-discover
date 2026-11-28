# Coy Discover

> **SDE Intern Take-Home Assignment** — Fiquity Technology Pvt Ltd (Coy)

A standalone, mobile-first swipe-based discovery experience built as a proposed feature extension for [Coy](https://getcoy.com) — a double-blind mutual-crush platform. Built from scratch in one focused session across 9 milestones, each approved before the next began.

---

## What This Is

Coy's existing product lets users add specific people as crushes — no browsing, no swiping, no photos. **Coy Discover** proposes a new surface that solves Coy's cold-start problem: *what do new users do before they have a specific crush in mind?*

The answer preserves Coy's core privacy contract exactly:

- Users swipe through profiles anonymously
- A like is **never revealed** to the other person
- Identity unlocks **only on mutual like** — same double-blind mechanic, new surface

---

## Demo

> Run locally in under 2 minutes — the database seeds itself automatically on first start.

```bash
git clone https://github.com/KARTIKAY-SHUKLA1/coy-discover.git
cd coy-discover
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → navigate to **Discover**.

**Prerequisite:** Node.js 22+ (required for the built-in `node:sqlite` module)

> **Feed looks empty?** Run `npm run db:reset` then restart `npm run dev`. This clears all swipes and re-seeds 30 fresh profiles.

---

## Milestones Completed

| # | Milestone | What was built |
|---|---|---|
| M1 | Project Foundation | Next.js 14 App Router, TypeScript strict, Tailwind, app shell |
| M2 | Database Layer | SQLite schema, migrations, seed (30+ profiles), idempotent runner |
| M3 | API Routes | `GET /api/feed`, `POST /api/swipe`, `GET /api/matches` with privacy guarantees |
| M4 | Swipe UI | Drag gestures, card stack, spring physics, Like/Pass buttons |
| M5 | Match Modal | "It's a Match!" modal, Framer Motion animations, both profile photos |
| M6 | Chats Integration | Matches section inside Chats tab with All/Matches/Admirers/Crushes filters |
| M7 | Navigation | Four-tab bottom nav, active states, keyboard accessibility |
| M8 | UI Polish & A11y | ARIA roles, semantic HTML, responsive card heights, focus management |
| M9 | Docs & Submission | README, API docs, final audit, all checks passing |

---

## Privacy Architecture

The non-negotiable invariant throughout:

> At no point should any API response, timing difference, or feed ordering reveal that profile X has liked the logged-in user — unless a mutual match exists.

**Six enforcement layers:**

1. **SQL** — `GET /api/feed` only filters `WHERE swiper_id = me`. Never joins on incoming likes.
2. **TypeScript** — `ProfileFeedItem` has no `liked_me` field. The compiler rejects any accidental addition.
3. **Randomisation** — `ORDER BY RANDOM()` prevents order-based inference.
4. **Transactions** — match detection + insertion inside `BEGIN IMMEDIATE`. No observable intermediate state.
5. **Uniform responses** — pass, one-sided like, and repeated swipe all return `{ matched: false }`. No shape difference.
6. **Tests** — 7 of 58 tests explicitly assert privacy invariants by name.

---

## Key Implementation Decisions

### Why `node:sqlite` instead of `better-sqlite3`?
Node 22 ships SQLite as a built-in module. Zero native compilation, zero install complexity, identical synchronous API. The right tool when you control the Node version.

### Why cursor-based pagination on the feed?
`ORDER BY RANDOM()` means offset-based pagination is meaningless — page 2 would return a completely different random set. Cursor pagination with `LIMIT + 1` correctly detects whether a next page exists without double-querying.

### Why `BEGIN IMMEDIATE` for match creation?
A write-lock is acquired before the mutual-like check runs. Two concurrent `POST /api/swipe` requests from the same pair cannot both see "no match yet" and both insert a match row. The second one finds the existing match and returns it idempotently.

### Why auto-seed inside `createConnection()`?
Next.js's `instrumentation.ts` hook doesn't fire reliably on Windows in dev mode. Moving the seed check into `createConnection()` (runs before the first API call, every time) means the app works immediately after `npm run dev` with no manual step.

---

## API Reference

### `GET /api/feed`

Returns a randomised page of unswiped profiles. **Never reveals incoming likes.**

| Param | Type | Default |
|---|---|---|
| `limit` | integer 1–50 | `10` |
| `cursor` | string | — |

```json
{
  "profiles": [
    {
      "id": "uuid",
      "name": "Priya Sharma",
      "age": 21,
      "college": "Delhi University",
      "course": "BSc Economics",
      "year": 2,
      "bio": "Coffee addict. Economics nerd.",
      "avatar_url": "https://randomuser.me/api/portraits/women/1.jpg",
      "interests": ["Coffee", "Economics", "Travel"]
    }
  ],
  "next_cursor": "uuid-or-null"
}
```

### `POST /api/swipe`

Records a like or pass. Detects mutual matches atomically.

```json
// Request
{ "target_id": "uuid", "direction": "like" }

// No match
{ "matched": false }

// Mutual match
{ "matched": true, "match": { "id": "uuid", "matched_at": "ISO-8601", "profile": { ... } } }
```

**Idempotent:** Sending the same swipe twice returns the previous outcome, never an error.

### `GET /api/matches`

Returns all confirmed mutual matches. Reads only the `matches` table — never raw `swipes`.

```json
{ "matches": [{ "id": "uuid", "matched_at": "ISO-8601", "profile": { ... } }] }
```

---

## Database Schema

```sql
profiles  (id PK, name, age, college, course, year, bio, interests JSON, avatar_url)
swipes    (id PK, swiper_id → profiles, swiped_id → profiles,
           direction CHECK IN ('like','pass'),
           UNIQUE(swiper_id, swiped_id),
           CHECK swiper_id != swiped_id)           ← self-swipe rejected at DB level
matches   (id PK, user1_id → profiles, user2_id → profiles,
           UNIQUE(user1_id, user2_id),
           CHECK user1_id < user2_id)              ← canonical ordering, no (A,B)+(B,A) duplicates
```

---

## Tests (58 passing)

```bash
npm run test
```

| File | Tests | What's covered |
|---|---|---|
| `tests/db/migrations.test.ts` | 16 | Schema, FK constraints, self-swipe guard, duplicate prevention |
| `tests/db/seed.test.ts` | 10 | Profile count, logged-in user identity, pre-seeded likes |
| `tests/api/discover.test.ts` | 32 | Feed privacy, swipe idempotency, match creation, `getMatches` privacy |

**Privacy-critical test names (run them and read the output):**
```
PRIVACY: profiles who pre-liked the user still appear in the feed
PRIVACY: feed profiles have no liked_me field
PRIVACY: one-sided like never appears as a match
PRIVACY: pre-seeded incoming likes on logged-in user do not appear as matches
```

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── feed/route.ts       GET /api/feed — privacy-safe feed
│   │   ├── swipe/route.ts      POST /api/swipe — Zod validation + atomic match
│   │   └── matches/route.ts    GET /api/matches — confirmed matches only
│   ├── discover/page.tsx       Swipe card stack + match modal
│   ├── chats/page.tsx          Chats hub with filter tabs
│   ├── home/page.tsx
│   └── profile/page.tsx
├── components/
│   ├── discover/               CardStack, SwipeCard, SwipeButtons, MatchModal, ...
│   ├── chats/                  MatchesList, MatchListItem
│   └── layout/                 AppHeader, BottomNav
├── hooks/
│   ├── useFeed.ts              Feed fetching + cursor pagination
│   └── useMatches.ts           Matches fetching
├── lib/
│   ├── api/
│   │   ├── discover.ts         getFeed(), recordSwipe(), getMatches() — all business logic
│   │   ├── auth.ts             Simulated auth (LOGGED_IN_USER_ID)
│   │   ├── client.ts           Typed fetch wrappers
│   │   └── response.ts         ok(), badRequest(), unauthorized()
│   ├── db/
│   │   ├── index.ts            getDb() singleton, auto-migrate + auto-seed
│   │   ├── migrate.ts          runMigrations() — idempotent SQL runner
│   │   └── sqlite-adapter.ts   node:sqlite wrapper
│   └── seed.ts                 31 profiles, 8 pre-seeded likes, INSERT OR IGNORE
├── types/index.ts              Shared types — ProfileFeedItem has no liked_me field (by design)
└── instrumentation.ts          Next.js hook: migrate + seed on server start
db/migrations/001_init.sql      Full schema with constraints and indexes
tests/                          58 Vitest tests
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript 5 (strict) |
| Database | SQLite via `node:sqlite` (Node 22 built-in) |
| Styling | Tailwind CSS 3 |
| Animation | Framer Motion 14 |
| Validation | Zod 3 |
| Testing | Vitest 2 |

**Zero unnecessary dependencies.** No `better-sqlite3`, no TanStack Query, no shadcn/ui, no Supertest, no ORM.

---

## Verification

```bash
npm run type-check    # 0 TypeScript errors
npm run lint          # 0 ESLint warnings or errors
npm run test          # 58/58 passing
npm run build         # Production build succeeds
```

---

## Known Limitations

| Area | Detail |
|---|---|
| Messaging | Not implemented. "Say hi" shows a coming-soon nudge. |
| Authentication | Simulated via `LOGGED_IN_USER_ID` in `.env`. Not production auth. |
| Profile editing | Settings page is a visual stub. |
| Admirers / Crushes tabs | Intentional empty states — one-sided likes are never exposed. |

---

## Author

**Kartikay Shukla** — SDE Intern Candidate  
Take-home assignment for Coy / Fiquity Technology Pvt Ltd

---

*This project is submitted as part of a job application and is not licensed for redistribution.*
