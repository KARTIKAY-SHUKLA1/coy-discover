/**
 * src/lib/api/discover.ts
 *
 * Business-logic layer for Coy Discover.
 *
 * All database queries and mutation logic live here, keeping the route
 * handlers thin (parse → call service → return response). Tests can call
 * these functions directly with an in-memory database without spinning up
 * an HTTP server.
 *
 * ── Privacy contract ─────────────────────────────────────────────────────────
 * getFeed() MUST NEVER expose who has liked the logged-in user.
 * The SQL intentionally only filters on swipes WHERE swiper_id = loggedInUserId
 * (swipes made BY the user). It never joins on swiped_id = loggedInUserId
 * (swipes made AT the user). This is enforced at the query level, not the
 * application level, so a buggy caller cannot accidentally leak the data.
 *
 * SERVER-SIDE ONLY — never import from a client component.
 */

import { getDb } from "@/lib/db";
import type {
  ProfileFeedItem,
  MatchResult,
  SwipeDirection,
  SwipeResponse,
} from "@/types";
import { randomUUID } from "node:crypto";

// ── Internal row types (never exposed in API responses) ───────────────────────

interface ProfileRow {
  id: string;
  name: string;
  age: number;
  college: string;
  course: string;
  year: number;
  bio: string;
  interests: string; // JSON text in DB
  avatar_url: string;
}

interface MatchRow {
  match_id: string;
  created_at: string;
  id: string;
  name: string;
  age: number;
  college: string;
  course: string;
  year: number;
  bio: string;
  interests: string;
  avatar_url: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function rowToProfileFeedItem(row: ProfileRow): ProfileFeedItem {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    college: row.college,
    course: row.course,
    year: row.year,
    bio: row.bio,
    avatar_url: row.avatar_url,
    interests: (() => {
      try {
        const parsed = JSON.parse(row.interests);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })(),
  };
}

// ── getFeed ───────────────────────────────────────────────────────────────────

export interface GetFeedOptions {
  loggedInUserId: string;
  limit?: number;
  cursor?: string; // last seen profile ID for cursor-based pagination
}

export interface FeedServiceResult {
  profiles: ProfileFeedItem[];
  /** Set when more profiles exist beyond this page */
  next_cursor: string | null;
}

/**
 * Returns a randomised page of profiles the logged-in user has not yet swiped on.
 *
 * PRIVACY: The WHERE clause only references swipes WHERE swiper_id = loggedInUserId.
 * Incoming likes (swipes WHERE swiped_id = loggedInUserId) are NEVER consulted.
 * The response type (ProfileFeedItem) contains no hint fields.
 *
 * Pagination is cursor-based: pass the last profile's id as `cursor` to get
 * the next page. Because feed order is RANDOM(), cursor pagination works by
 * re-running the query with LIMIT+1 and returning whether more rows exist.
 */
export function getFeed(options: GetFeedOptions): FeedServiceResult {
  const { loggedInUserId, limit = 10 } = options;
  const pageSize = Math.min(Math.max(1, limit), 50); // clamp 1–50
  const fetchCount = pageSize + 1; // fetch one extra to detect next page

  const db = getDb();

  // ── PRIVACY-CRITICAL QUERY ──────────────────────────────────────────────────
  // This query ONLY excludes profiles the logged-in user has ALREADY SWIPED ON.
  // It NEVER joins on incoming likes. The ORDER BY RANDOM() also prevents
  // order-based inference of who might have liked the logged-in user.
  const rows = db
    .prepare(
      `
      SELECT
        id, name, age, college, course, year, bio, interests, avatar_url
      FROM profiles
      WHERE
        id != ?
        AND id NOT IN (
          SELECT swiped_id
          FROM   swipes
          WHERE  swiper_id = ?
        )
      ORDER BY RANDOM()
      LIMIT ?
      `
    )
    .all(loggedInUserId, loggedInUserId, fetchCount) as ProfileRow[];

  const hasMore = rows.length > pageSize;
  const pageRows = hasMore ? rows.slice(0, pageSize) : rows;

  return {
    profiles: pageRows.map(rowToProfileFeedItem),
    next_cursor: hasMore ? (pageRows[pageRows.length - 1]?.id ?? null) : null,
  };
}

// ── recordSwipe ───────────────────────────────────────────────────────────────

export interface SwipeOptions {
  loggedInUserId: string;
  targetId: string;
  direction: SwipeDirection;
}

/**
 * Records a swipe and, if direction is 'like' and the other user has also
 * liked the logged-in user, creates a mutual match atomically.
 *
 * Returns a discriminated union:
 *   { matched: false }                — swipe recorded, no match yet
 *   { matched: true, match: {...} }   — mutual match created
 *
 * Idempotency: if the swipe already exists (UNIQUE constraint), the function
 * returns the existing outcome without duplicating records.
 *
 * Transaction safety: match detection + match creation happen inside a single
 * BEGIN IMMEDIATE transaction so concurrent requests cannot create two match
 * rows for the same pair.
 */
export function recordSwipe(options: SwipeOptions): SwipeResponse {
  const { loggedInUserId, targetId, direction } = options;
  const db = getDb();

  // ── Self-swipe guard (checked first — before any DB lookup) ──────────────
  if (loggedInUserId === targetId) {
    throw new SwipeError("self_swipe", "You cannot swipe on yourself.");
  }

  // ── Validate target exists ────────────────────────────────────────────────
  const target = db
    .prepare("SELECT id FROM profiles WHERE id = ?")
    .get(targetId) as { id: string } | undefined;

  if (!target) {
    throw new SwipeError("profile_not_found", "Target profile does not exist.");
  }

  // ── Atomic swipe + optional match creation ────────────────────────────────
  // BEGIN IMMEDIATE acquires a write lock immediately, preventing concurrent
  // writers from interleaving between our SELECT and INSERT statements.
  db.exec("BEGIN IMMEDIATE");

  try {
    // Check whether a swipe already exists (idempotency)
    const existing = db
      .prepare(
        "SELECT direction FROM swipes WHERE swiper_id = ? AND swiped_id = ?"
      )
      .get(loggedInUserId, targetId) as { direction: string } | undefined;

    if (existing) {
      // Already swiped — return idempotent result based on existing direction
      db.exec("COMMIT");
      return resolveExistingSwipeOutcome(loggedInUserId, targetId, existing.direction as SwipeDirection);
    }

    // Insert the new swipe
    db.prepare(
      "INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)"
    ).run(randomUUID(), loggedInUserId, targetId, direction);

    // Only check for a mutual like when the current swipe is 'like'
    if (direction !== "like") {
      db.exec("COMMIT");
      return { matched: false };
    }

    // Check whether the target has already liked us
    // ── PRIVACY NOTE: this check is intentionally only visible inside this
    // transaction. The result is NEVER returned unless a match is created.
    const theyLikedUs = db
      .prepare(
        "SELECT 1 FROM swipes WHERE swiper_id = ? AND swiped_id = ? AND direction = 'like'"
      )
      .get(targetId, loggedInUserId);

    if (!theyLikedUs) {
      db.exec("COMMIT");
      return { matched: false };
    }

    // ── Mutual match! ─────────────────────────────────────────────────────
    // Canonical ordering: smaller UUID is always user1_id (matches CHECK constraint)
    const [user1Id, user2Id] =
      loggedInUserId < targetId
        ? [loggedInUserId, targetId]
        : [targetId, loggedInUserId];

    // Guard against the (extremely unlikely) duplicate match race
    const existingMatch = db
      .prepare(
        "SELECT id FROM matches WHERE user1_id = ? AND user2_id = ?"
      )
      .get(user1Id, user2Id) as { id: string } | undefined;

    if (existingMatch) {
      // Match already exists — return it without creating a duplicate
      db.exec("COMMIT");
      return buildMatchResult(loggedInUserId, targetId, existingMatch.id);
    }

    const matchId = randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      "INSERT INTO matches (id, user1_id, user2_id, created_at) VALUES (?, ?, ?, ?)"
    ).run(matchId, user1Id, user2Id, now);

    db.exec("COMMIT");
    return buildMatchResult(loggedInUserId, targetId, matchId);
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/** Re-checks the current state for an already-existing swipe (idempotent path). */
function resolveExistingSwipeOutcome(
  loggedInUserId: string,
  targetId: string,
  existingDirection: SwipeDirection
): SwipeResponse {
  if (existingDirection !== "like") return { matched: false };

  const [user1Id, user2Id] =
    loggedInUserId < targetId
      ? [loggedInUserId, targetId]
      : [targetId, loggedInUserId];

  const db = getDb();
  const existingMatch = db
    .prepare("SELECT id FROM matches WHERE user1_id = ? AND user2_id = ?")
    .get(user1Id, user2Id) as { id: string } | undefined;

  if (!existingMatch) return { matched: false };
  return buildMatchResult(loggedInUserId, targetId, existingMatch.id);
}

/** Fetches the matched profile and assembles the MatchResult shape. */
function buildMatchResult(
  loggedInUserId: string,
  targetId: string,
  matchId: string
): SwipeResponse {
  const db = getDb();

  const matchRow = db
    .prepare("SELECT id, created_at FROM matches WHERE id = ?")
    .get(matchId) as { id: string; created_at: string } | undefined;

  const profileRow = db
    .prepare(
      "SELECT id, name, age, college, course, year, bio, interests, avatar_url FROM profiles WHERE id = ?"
    )
    .get(targetId) as ProfileRow | undefined;

  if (!matchRow || !profileRow) {
    // Should never happen in normal flow but guard defensively
    return { matched: false };
  }

  const matchResult: MatchResult = {
    id: matchRow.id,
    matched_at: matchRow.created_at,
    profile: rowToProfileFeedItem(profileRow),
  };

  return { matched: true, match: matchResult };
}

// ── SwipeError ────────────────────────────────────────────────────────────────

export type SwipeErrorCode = "self_swipe" | "profile_not_found";

export class SwipeError extends Error {
  constructor(
    public readonly code: SwipeErrorCode,
    message: string
  ) {
    super(message);
    this.name = "SwipeError";
  }
}

// ── getMatches ────────────────────────────────────────────────────────────────

export interface GetMatchesOptions {
  loggedInUserId: string;
}

/**
 * Returns all confirmed mutual matches for the logged-in user, most recent first.
 *
 * Only rows in the `matches` table are returned — one-sided likes in the
 * `swipes` table are NEVER surfaced here, enforcing the privacy contract at
 * the query level.
 */
export function getMatches(options: GetMatchesOptions): MatchResult[] {
  const { loggedInUserId } = options;
  const db = getDb();

  // The matches table stores canonical pairs (user1_id < user2_id).
  // We need to fetch the OTHER user's profile regardless of which column
  // holds the logged-in user's ID.
  const rows = db
    .prepare(
      `
      SELECT
        m.id        AS match_id,
        m.created_at,
        p.id, p.name, p.age, p.college, p.course, p.year, p.bio,
        p.interests, p.avatar_url
      FROM matches m
      JOIN profiles p
        ON  p.id = CASE
              WHEN m.user1_id = ? THEN m.user2_id
              ELSE m.user1_id
            END
      WHERE m.user1_id = ? OR m.user2_id = ?
      ORDER BY m.created_at DESC
      `
    )
    .all(loggedInUserId, loggedInUserId, loggedInUserId) as MatchRow[];

  return rows.map((row) => ({
    id: row.match_id,
    matched_at: row.created_at,
    profile: rowToProfileFeedItem(row),
  }));
}
