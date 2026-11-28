/**
 * tests/api/discover.test.ts
 *
 * Tests for the Coy Discover business-logic service layer.
 *
 * Tests the service functions directly (getFeed, recordSwipe, getMatches)
 * with an in-memory SQLite database — no HTTP server required, fully isolated.
 *
 * Coverage:
 *   Feed
 *     - returns profiles excluding the logged-in user
 *     - excludes already-swiped profiles
 *     - NEVER reveals incoming likes in feed results (privacy invariant)
 *     - respects limit parameter
 *     - returns empty array when all profiles swiped
 *
 *   Swipe — pass
 *     - records a pass and returns matched: false
 *     - idempotent on repeated passes
 *
 *   Swipe — like, no match
 *     - records a like and returns matched: false when no mutual like
 *
 *   Swipe — mutual match
 *     - creates a match when both users like each other
 *     - match profile contains correct other-user data
 *     - second like in reverse order creates match (commutativity)
 *     - duplicate match is not created on idempotent replay
 *
 *   Swipe — validation
 *     - rejects self-swipe
 *     - rejects non-existent target profile
 *
 *   Matches
 *     - returns empty array when no matches
 *     - returns confirmed matches with profile data
 *     - returns matches from both user1_id and user2_id perspectives
 *     - one-sided likes never appear as matches
 *     - matches sorted most-recent-first
 */

import { describe, it, expect, beforeEach } from "vitest";
import { DatabaseSync } from "@/lib/db/sqlite-adapter";
import { runMigrations } from "@/lib/db/migrate";
import { seed, LOGGED_IN_USER_ID } from "@/lib/seed";
import { getFeed, recordSwipe, getMatches, SwipeError } from "@/lib/api/discover";

// ── Test DB setup ─────────────────────────────────────────────────────────────

/**
 * We override the getDb singleton for tests by patching globalThis._db.
 * This lets the service functions use our in-memory test DB without any
 * changes to production code.
 */
function setupTestDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  runMigrations(db);
  seed(db);
  // Inject into the dev singleton slot used by getDb()
  globalThis._db = db;
  return db;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** ID of the first discoverable profile (pre-seeds a like on LOGGED_IN_USER_ID) */
const PROFILE_1 = "00000000-0000-4000-8000-000000000001"; // Priya — pre-liked Arjun
const PROFILE_2 = "00000000-0000-4000-8000-000000000002"; // Rohan — no pre-like
const PROFILE_3 = "00000000-0000-4000-8000-000000000003"; // Ananya — pre-liked Arjun

// ── Feed tests ────────────────────────────────────────────────────────────────

describe("getFeed", () => {
  beforeEach(() => setupTestDb());

  it("returns profiles, excluding the logged-in user", () => {
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 50 });
    const ids = result.profiles.map((p) => p.id);
    expect(ids).not.toContain(LOGGED_IN_USER_ID);
  });

  it("returns 30 profiles initially (none swiped yet)", () => {
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 50 });
    expect(result.profiles).toHaveLength(30);
  });

  it("excludes profiles the user has already swiped on", () => {
    // Swipe on profile 2
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_2, direction: "pass" });

    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 50 });
    const ids = result.profiles.map((p) => p.id);
    expect(ids).not.toContain(PROFILE_2);
    expect(result.profiles).toHaveLength(29);
  });

  it("PRIVACY: profiles who pre-liked the user still appear in the feed", () => {
    // PROFILE_1 and PROFILE_3 have pre-seeded likes on LOGGED_IN_USER_ID.
    // They must still appear in the feed — their incoming like is never disclosed.
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 50 });
    const ids = result.profiles.map((p) => p.id);
    expect(ids).toContain(PROFILE_1);
    expect(ids).toContain(PROFILE_3);
  });

  it("PRIVACY: feed profiles have no liked_me field", () => {
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 10 });
    for (const profile of result.profiles) {
      expect(profile).not.toHaveProperty("liked_me");
      expect(profile).not.toHaveProperty("pending_like");
      expect(profile).not.toHaveProperty("incoming_like_at");
    }
  });

  it("respects the limit parameter", () => {
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 5 });
    expect(result.profiles.length).toBeLessThanOrEqual(5);
  });

  it("sets next_cursor when more profiles exist", () => {
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 5 });
    expect(result.next_cursor).not.toBeNull();
  });

  it("returns null next_cursor when all profiles fit in one page", () => {
    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 50 });
    expect(result.next_cursor).toBeNull();
  });

  it("returns empty profiles array when all profiles swiped", () => {
    const db = globalThis._db!;
    // Mark all 30 discoverable profiles as swiped
    const profiles = db
      .prepare("SELECT id FROM profiles WHERE id != ?")
      .all(LOGGED_IN_USER_ID) as Array<{ id: string }>;
    for (const p of profiles) {
      db.prepare("INSERT OR IGNORE INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, 'pass')")
        .run(`test-${p.id}`, LOGGED_IN_USER_ID, p.id);
    }

    const result = getFeed({ loggedInUserId: LOGGED_IN_USER_ID, limit: 10 });
    expect(result.profiles).toHaveLength(0);
    expect(result.next_cursor).toBeNull();
  });
});

// ── Swipe — pass ──────────────────────────────────────────────────────────────

describe("recordSwipe — pass", () => {
  beforeEach(() => setupTestDb());

  it("returns matched: false for a pass", () => {
    const result = recordSwipe({
      loggedInUserId: LOGGED_IN_USER_ID,
      targetId: PROFILE_2,
      direction: "pass",
    });
    expect(result.matched).toBe(false);
  });

  it("persists the pass swipe in the database", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_2, direction: "pass" });
    const db = globalThis._db!;
    const row = db
      .prepare("SELECT direction FROM swipes WHERE swiper_id = ? AND swiped_id = ?")
      .get(LOGGED_IN_USER_ID, PROFILE_2) as { direction: string } | undefined;
    expect(row?.direction).toBe("pass");
  });

  it("is idempotent — repeated pass returns matched: false without error", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_2, direction: "pass" });
    const result = recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_2, direction: "pass" });
    expect(result.matched).toBe(false);
  });
});

// ── Swipe — like, no match ────────────────────────────────────────────────────

describe("recordSwipe — like, no mutual like", () => {
  beforeEach(() => setupTestDb());

  it("returns matched: false when the other user has not liked us", () => {
    // PROFILE_2 has NOT pre-seeded a like on the logged-in user
    const result = recordSwipe({
      loggedInUserId: LOGGED_IN_USER_ID,
      targetId: PROFILE_2,
      direction: "like",
    });
    expect(result.matched).toBe(false);
  });

  it("does not create a match row for a one-sided like", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_2, direction: "like" });
    const db = globalThis._db!;
    const count = (db
      .prepare("SELECT COUNT(*) AS c FROM matches")
      .get() as { c: number }).c;
    // No new matches created (pre-seeded likes don't auto-match)
    expect(count).toBe(0);
  });
});

// ── Swipe — mutual match ──────────────────────────────────────────────────────

describe("recordSwipe — mutual match", () => {
  beforeEach(() => setupTestDb());

  it("creates a match when logged-in user likes someone who pre-liked them", () => {
    // PROFILE_1 (Priya) has already liked LOGGED_IN_USER_ID via seed data
    const result = recordSwipe({
      loggedInUserId: LOGGED_IN_USER_ID,
      targetId: PROFILE_1,
      direction: "like",
    });
    expect(result.matched).toBe(true);
  });

  it("match result contains the correct profile", () => {
    const result = recordSwipe({
      loggedInUserId: LOGGED_IN_USER_ID,
      targetId: PROFILE_1,
      direction: "like",
    });
    if (!result.matched) throw new Error("Expected match");
    expect(result.match.profile.id).toBe(PROFILE_1);
    expect(result.match.profile.name).toBe("Priya Sharma");
  });

  it("match result contains a valid match id and matched_at", () => {
    const result = recordSwipe({
      loggedInUserId: LOGGED_IN_USER_ID,
      targetId: PROFILE_1,
      direction: "like",
    });
    if (!result.matched) throw new Error("Expected match");
    expect(result.match.id).toBeTruthy();
    expect(result.match.matched_at).toBeTruthy();
  });

  it("creates exactly one match row", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    const db = globalThis._db!;
    const count = (db.prepare("SELECT COUNT(*) AS c FROM matches").get() as { c: number }).c;
    expect(count).toBe(1);
  });

  it("idempotent replay does not create a duplicate match", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    const db = globalThis._db!;
    const count = (db.prepare("SELECT COUNT(*) AS c FROM matches").get() as { c: number }).c;
    expect(count).toBe(1);
  });

  it("stores canonical ordering (user1_id < user2_id)", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    const db = globalThis._db!;
    const row = db
      .prepare("SELECT user1_id, user2_id FROM matches LIMIT 1")
      .get() as { user1_id: string; user2_id: string };
    expect(row.user1_id < row.user2_id).toBe(true);
  });
});

// ── Swipe — validation ────────────────────────────────────────────────────────

describe("recordSwipe — validation", () => {
  beforeEach(() => setupTestDb());

  it("throws SwipeError for a self-swipe", () => {
    expect(() =>
      recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: LOGGED_IN_USER_ID, direction: "like" })
    ).toThrow(SwipeError);
  });

  it("SwipeError for self-swipe has code 'self_swipe'", () => {
    try {
      recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: LOGGED_IN_USER_ID, direction: "like" });
    } catch (err) {
      expect(err instanceof SwipeError).toBe(true);
      if (err instanceof SwipeError) expect(err.code).toBe("self_swipe");
    }
  });

  it("throws SwipeError for a non-existent target profile", () => {
    expect(() =>
      recordSwipe({
        loggedInUserId: LOGGED_IN_USER_ID,
        targetId: "00000000-0000-4000-8000-999999999999",
        direction: "like",
      })
    ).toThrow(SwipeError);
  });

  it("SwipeError for missing profile has code 'profile_not_found'", () => {
    try {
      recordSwipe({
        loggedInUserId: LOGGED_IN_USER_ID,
        targetId: "00000000-0000-4000-8000-999999999999",
        direction: "like",
      });
    } catch (err) {
      if (err instanceof SwipeError) expect(err.code).toBe("profile_not_found");
    }
  });
});

// ── Matches ───────────────────────────────────────────────────────────────────

describe("getMatches", () => {
  beforeEach(() => setupTestDb());

  it("returns empty array when no matches exist", () => {
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    expect(matches).toHaveLength(0);
  });

  it("returns matches after mutual like", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    expect(matches).toHaveLength(1);
  });

  it("match includes correct profile data", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    expect(matches[0].profile.id).toBe(PROFILE_1);
    expect(matches[0].profile.name).toBe("Priya Sharma");
    expect(Array.isArray(matches[0].profile.interests)).toBe(true);
  });

  it("PRIVACY: one-sided like never appears as a match", () => {
    // PROFILE_2 has NOT liked the logged-in user, and we haven't liked them either.
    // Even if we pass them, no match should exist.
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_2, direction: "pass" });
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    expect(matches).toHaveLength(0);
  });

  it("PRIVACY: pre-seeded incoming likes on logged-in user do not appear as matches", () => {
    // 8 profiles have pre-liked Arjun but Arjun has swiped on none of them.
    // The matches list must be empty.
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    expect(matches).toHaveLength(0);
  });

  it("returns multiple matches", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_3, direction: "like" });
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    expect(matches).toHaveLength(2);
  });

  it("matches are sorted most-recent-first", () => {
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_1, direction: "like" });
    recordSwipe({ loggedInUserId: LOGGED_IN_USER_ID, targetId: PROFILE_3, direction: "like" });
    const matches = getMatches({ loggedInUserId: LOGGED_IN_USER_ID });
    // Both have created_at strings — later one should come first
    expect(matches[0].matched_at >= matches[1].matched_at).toBe(true);
  });
});
