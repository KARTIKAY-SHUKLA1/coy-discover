/**
 * tests/db/migrations.test.ts
 *
 * Tests for the database migration runner and schema integrity.
 *
 * Uses in-memory SQLite databases via Node.js 22 built-in `node:sqlite`
 * so each test is fully isolated and fast — no files written to disk.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { DatabaseSync } from "@/lib/db/sqlite-adapter";
import { runMigrations } from "@/lib/db/migrate";

// ── Helpers ───────────────────────────────────────────────────────────────────

function freshDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

// ── Migration runner ──────────────────────────────────────────────────────────

describe("runMigrations", () => {
  it("creates the _migrations meta-table", () => {
    const db = freshDb();
    runMigrations(db);

    const row = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='_migrations'"
      )
      .get() as { name: string } | undefined;
    expect(row).toBeDefined();
  });

  it("creates the profiles table", () => {
    const db = freshDb();
    runMigrations(db);

    const row = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='profiles'"
      )
      .get() as { name: string } | undefined;
    expect(row).toBeDefined();
  });

  it("creates the swipes table", () => {
    const db = freshDb();
    runMigrations(db);

    const row = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='swipes'"
      )
      .get() as { name: string } | undefined;
    expect(row).toBeDefined();
  });

  it("creates the matches table", () => {
    const db = freshDb();
    runMigrations(db);

    const row = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='matches'"
      )
      .get() as { name: string } | undefined;
    expect(row).toBeDefined();
  });

  it("records applied migration in _migrations", () => {
    const db = freshDb();
    runMigrations(db);

    const rows = db.prepare("SELECT name FROM _migrations").all() as Array<{ name: string }>;
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].name).toBe("001_init.sql");
  });

  it("is idempotent — running twice does not throw", () => {
    const db = freshDb();
    runMigrations(db);

    expect(() => runMigrations(db)).not.toThrow();
  });

  it("does not duplicate _migrations entries on second run", () => {
    const db = freshDb();
    runMigrations(db);
    runMigrations(db);

    const rows = db.prepare("SELECT name FROM _migrations WHERE name = '001_init.sql'").all();
    expect(rows).toHaveLength(1);
  });
});

// ── Schema constraints — swipes ───────────────────────────────────────────────

describe("swipes table constraints", () => {
  let db: DatabaseSync;

  beforeEach(() => {
    db = freshDb();
    runMigrations(db);

    // Insert two profiles to swipe between
    db.prepare(
      "INSERT INTO profiles (id, name, age, college, course, year, bio, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run("user-a", "Alice", 21, "IIT Bombay", "BTech CS", 3, "Bio A", "https://example.com/a.jpg");

    db.prepare(
      "INSERT INTO profiles (id, name, age, college, course, year, bio, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run("user-b", "Bob", 22, "IIT Delhi", "BTech CS", 3, "Bio B", "https://example.com/b.jpg");
  });

  it("accepts a valid swipe", () => {
    expect(() =>
      db
        .prepare("INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)")
        .run("sw-1", "user-a", "user-b", "like")
    ).not.toThrow();
  });

  it("rejects a self-swipe (swiper_id = swiped_id)", () => {
    expect(() =>
      db
        .prepare("INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)")
        .run("sw-2", "user-a", "user-a", "like")
    ).toThrow();
  });

  it("rejects a duplicate swipe (UNIQUE constraint)", () => {
    db.prepare("INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)").run(
      "sw-3",
      "user-a",
      "user-b",
      "like"
    );

    expect(() =>
      db
        .prepare("INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)")
        .run("sw-4", "user-a", "user-b", "pass")
    ).toThrow();
  });

  it("rejects an invalid direction value", () => {
    expect(() =>
      db
        .prepare("INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)")
        .run("sw-5", "user-a", "user-b", "superlike")
    ).toThrow();
  });

  it("rejects a swipe referencing a non-existent profile (FK)", () => {
    expect(() =>
      db
        .prepare("INSERT INTO swipes (id, swiper_id, swiped_id, direction) VALUES (?, ?, ?, ?)")
        .run("sw-6", "user-a", "ghost-id", "like")
    ).toThrow();
  });
});

// ── Schema constraints — matches ──────────────────────────────────────────────

describe("matches table constraints", () => {
  let db: DatabaseSync;

  beforeEach(() => {
    db = freshDb();
    runMigrations(db);

    db.prepare(
      "INSERT INTO profiles (id, name, age, college, course, year, bio, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run("aaaa", "Alice", 21, "IIT Bombay", "BTech CS", 3, "Bio A", "https://example.com/a.jpg");

    db.prepare(
      "INSERT INTO profiles (id, name, age, college, course, year, bio, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run("bbbb", "Bob", 22, "IIT Delhi", "BTech CS", 3, "Bio B", "https://example.com/b.jpg");
  });

  it("accepts a valid match (user1_id < user2_id)", () => {
    expect(() =>
      db
        .prepare("INSERT INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)")
        .run("m-1", "aaaa", "bbbb")
    ).not.toThrow();
  });

  it("rejects a match where user1_id > user2_id (order constraint)", () => {
    expect(() =>
      db
        .prepare("INSERT INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)")
        .run("m-2", "bbbb", "aaaa")
    ).toThrow();
  });

  it("rejects a duplicate match (UNIQUE constraint)", () => {
    db.prepare("INSERT INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)").run("m-3", "aaaa", "bbbb");

    expect(() =>
      db
        .prepare("INSERT INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)")
        .run("m-4", "aaaa", "bbbb")
    ).toThrow();
  });

  it("rejects a match referencing a non-existent profile (FK)", () => {
    expect(() =>
      db
        .prepare("INSERT INTO matches (id, user1_id, user2_id) VALUES (?, ?, ?)")
        .run("m-5", "aaaa", "ghost-id")
    ).toThrow();
  });
});
