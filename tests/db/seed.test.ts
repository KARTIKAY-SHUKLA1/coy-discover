/**
 * tests/db/seed.test.ts
 *
 * Tests for the seed function.
 *
 * Verifies:
 *   - Correct number of profiles is created
 *   - Logged-in user has the correct UUID
 *   - Seed is idempotent (running twice creates no duplicates)
 *   - Exactly 8 pre-seeded likes exist on the logged-in user
 *   - All pre-seeded likes have direction = 'like'
 *
 * Privacy invariant tests:
 *   - Profiles in the feed query (not yet swiped by logged-in user) never
 *     carry any hint about whether they have liked the logged-in user
 */

import { describe, it, expect, beforeEach } from "vitest";
import { DatabaseSync } from "@/lib/db/sqlite-adapter";
import { runMigrations } from "@/lib/db/migrate";
import { seed, LOGGED_IN_USER_ID } from "@/lib/seed";

// ── Helpers ───────────────────────────────────────────────────────────────────

function freshMigratedDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  runMigrations(db);
  return db;
}

// ── Seed counts ───────────────────────────────────────────────────────────────

describe("seed — profile counts", () => {
  let db: DatabaseSync;

  beforeEach(() => {
    db = freshMigratedDb();
    seed(db);
  });

  it("creates exactly 31 profiles in total (30 discoverable + logged-in user)", () => {
    const { count } = db.prepare("SELECT COUNT(*) AS count FROM profiles").get() as { count: number };
    expect(count).toBe(31);
  });

  it("creates exactly 30 discoverable profiles (excluding logged-in user)", () => {
    const { count } = db
      .prepare("SELECT COUNT(*) AS count FROM profiles WHERE id != ?")
      .get(LOGGED_IN_USER_ID) as { count: number };
    expect(count).toBe(30);
  });

  it("inserts the logged-in user with the correct UUID", () => {
    const row = db
      .prepare("SELECT id, name FROM profiles WHERE id = ?")
      .get(LOGGED_IN_USER_ID) as { id: string; name: string } | undefined;
    expect(row).toBeDefined();
    expect(row!.id).toBe("00000000-0000-4000-8000-000000000000");
    expect(row!.name).toBe("Arjun Mehra");
  });
});

// ── Idempotency ───────────────────────────────────────────────────────────────

describe("seed — idempotency", () => {
  it("running seed twice does not duplicate profiles", () => {
    const db = freshMigratedDb();
    seed(db);
    seed(db);

    const { count } = db.prepare("SELECT COUNT(*) AS count FROM profiles").get() as { count: number };
    expect(count).toBe(31);
  });

  it("running seed twice does not duplicate swipes", () => {
    const db = freshMigratedDb();
    seed(db);
    seed(db);

    const { count } = db.prepare("SELECT COUNT(*) AS count FROM swipes").get() as { count: number };
    expect(count).toBe(8); // only the 8 pre-seeded likes
  });
});

// ── Pre-seeded likes ──────────────────────────────────────────────────────────

describe("seed — pre-seeded likes", () => {
  let db: DatabaseSync;

  beforeEach(() => {
    db = freshMigratedDb();
    seed(db);
  });

  it("creates exactly 8 pre-seeded likes directed at the logged-in user", () => {
    const { count } = db
      .prepare(
        "SELECT COUNT(*) AS count FROM swipes WHERE swiped_id = ? AND direction = 'like'"
      )
      .get(LOGGED_IN_USER_ID) as { count: number };
    expect(count).toBe(8);
  });

  it("all pre-seeded swipes have direction = 'like'", () => {
    const rows = db
      .prepare("SELECT direction FROM swipes WHERE swiped_id = ?")
      .all(LOGGED_IN_USER_ID) as Array<{ direction: string }>;
    for (const row of rows) {
      expect(row.direction).toBe("like");
    }
  });

  it("no pre-seeded swipe has the logged-in user as the swiper", () => {
    const { count } = db
      .prepare("SELECT COUNT(*) AS count FROM swipes WHERE swiper_id = ?")
      .get(LOGGED_IN_USER_ID) as { count: number };
    // Logged-in user has not swiped anyone during seeding
    expect(count).toBe(0);
  });
});

// ── Privacy invariant ─────────────────────────────────────────────────────────

describe("seed — privacy invariant (feed SQL)", () => {
  let db: DatabaseSync;

  beforeEach(() => {
    db = freshMigratedDb();
    seed(db);
  });

  it("feed query never exposes profiles who liked the logged-in user before a swipe", () => {
    // This is the exact SQL that GET /api/feed will use.
    // It must return profiles regardless of whether they liked the logged-in user.
    const feedProfiles = db
      .prepare(`
        SELECT id FROM profiles
        WHERE id != ?
          AND id NOT IN (
            SELECT swiped_id FROM swipes WHERE swiper_id = ?
          )
        ORDER BY RANDOM()
      `)
      .all(LOGGED_IN_USER_ID, LOGGED_IN_USER_ID) as Array<{ id: string }>;

    // All 30 discoverable profiles should be in the feed initially
    // (the logged-in user has not swiped anyone yet)
    expect(feedProfiles).toHaveLength(30);
  });

  it("feed SQL result rows contain no liked_me field", () => {
    const feedProfiles = db
      .prepare(`
        SELECT id, name, age, college, course, year, bio, interests, avatar_url
        FROM profiles
        WHERE id != ?
          AND id NOT IN (
            SELECT swiped_id FROM swipes WHERE swiper_id = ?
          )
        LIMIT 1
      `)
      .all(LOGGED_IN_USER_ID, LOGGED_IN_USER_ID) as Record<string, unknown>[];

    if (feedProfiles.length > 0) {
      expect(feedProfiles[0]).not.toHaveProperty("liked_me");
      expect(feedProfiles[0]).not.toHaveProperty("pending_like");
      expect(feedProfiles[0]).not.toHaveProperty("incoming_like_at");
    }
  });

  it("feed count is uniform regardless of who liked the logged-in user", () => {
    // After seeding: 8 profiles have liked Arjun.
    // The feed must still show all 30 — incoming likes must NOT filter the feed.
    const { count } = db
      .prepare(`
        SELECT COUNT(*) AS count FROM profiles
        WHERE id != ?
          AND id NOT IN (
            SELECT swiped_id FROM swipes WHERE swiper_id = ?
          )
      `)
      .get(LOGGED_IN_USER_ID, LOGGED_IN_USER_ID) as { count: number };

    expect(count).toBe(30);
  });
});
