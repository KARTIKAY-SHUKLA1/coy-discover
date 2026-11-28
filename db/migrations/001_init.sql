-- ─────────────────────────────────────────────────────────────────────────────
-- Migration 001 — Initial schema
--
-- Creates the three core tables for Coy Discover:
--   profiles  — discovery profiles (seed data + logged-in user)
--   swipes    — every like/pass action by any user
--   matches   — confirmed mutual matches (both sides liked)
--
-- Design decisions:
--   • All IDs are UUIDs stored as TEXT (SQLite has no native UUID type).
--   • Timestamps are ISO-8601 strings via strftime so they sort lexicographically.
--   • user1_id < user2_id enforced by CHECK — canonical ordering prevents duplicate
--     rows from e.g. (A,B) and (B,A) both being inserted.
--   • UNIQUE(swiper_id, swiped_id) prevents replaying a swipe.
--   • CHECK(swiper_id != swiped_id) prevents self-swipes at the DB level.
--   • ON DELETE CASCADE keeps referential integrity if a profile is ever removed.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── profiles ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS profiles (
  id         TEXT    NOT NULL PRIMARY KEY,
  name       TEXT    NOT NULL,
  age        INTEGER NOT NULL CHECK (age >= 18 AND age <= 35),
  college    TEXT    NOT NULL,
  course     TEXT    NOT NULL,
  year       INTEGER NOT NULL CHECK (year >= 1 AND year <= 6),
  bio        TEXT    NOT NULL CHECK (length(bio) <= 300),
  interests  TEXT    NOT NULL DEFAULT '[]',   -- JSON array stored as text
  avatar_url TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- ── swipes ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS swipes (
  id         TEXT    NOT NULL PRIMARY KEY,
  swiper_id  TEXT    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  swiped_id  TEXT    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  direction  TEXT    NOT NULL CHECK (direction IN ('like', 'pass')),
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),

  -- A user can only swipe on any given profile once
  CONSTRAINT uq_swipe UNIQUE (swiper_id, swiped_id),
  -- Prevent self-swipes at the database level
  CONSTRAINT chk_no_self_swipe CHECK (swiper_id != swiped_id)
);

-- ── matches ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS matches (
  id         TEXT    NOT NULL PRIMARY KEY,
  user1_id   TEXT    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id   TEXT    NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),

  -- Canonical ordering: smaller UUID is always user1_id.
  -- This guarantees (A, B) and (B, A) cannot both be inserted.
  CONSTRAINT uq_match   UNIQUE (user1_id, user2_id),
  CONSTRAINT chk_order  CHECK  (user1_id < user2_id)
);

-- ── indexes ───────────────────────────────────────────────────────────────────

-- Feed query: "profiles I have not yet swiped on"
CREATE INDEX IF NOT EXISTS idx_swipes_swiper ON swipes (swiper_id);

-- Privacy audit / mutual-like detection: "did this person swipe on me?"
CREATE INDEX IF NOT EXISTS idx_swipes_swiped ON swipes (swiped_id);

-- Matches queries: "all matches involving user X"
CREATE INDEX IF NOT EXISTS idx_matches_user1 ON matches (user1_id);
CREATE INDEX IF NOT EXISTS idx_matches_user2 ON matches (user2_id);

-- ── migration tracker ────────────────────────────────────────────────────────

-- Tracks which migration files have been applied.
-- Created here so the initial run is fully self-contained.
CREATE TABLE IF NOT EXISTS _migrations (
  name       TEXT NOT NULL PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
