/**
 * src/lib/db/index.ts
 *
 * SQLite database singleton for Coy Discover.
 *
 * Uses Node.js 22 built-in `node:sqlite` (DatabaseSync) — synchronous,
 * no native compilation required, identical API shape to better-sqlite3.
 *
 * WAL mode is set once and persists in the database file; foreign-key
 * enforcement must be set per connection (SQLite default is OFF).
 *
 * In development (Next.js HMR mode) the module may be re-evaluated many
 * times. We store the singleton on `globalThis` to survive hot reloads and
 * avoid opening dozens of connections.
 *
 * SERVER-SIDE ONLY — never import this from a client component or a file
 * that could be bundled for the browser. The next.config.mjs webpack
 * fallback prevents accidental client-side import.
 */

import { DatabaseSync } from "./sqlite-adapter";
import fs from "fs";
import path from "path";
import { env } from "@/lib/env";
import { runMigrations } from "./migrate";

// ── Types ────────────────────────────────────────────────────────────────────

// Extend globalThis so TypeScript knows about the HMR-safe cache.
declare global {
  // eslint-disable-next-line no-var
  var _db: DatabaseSync | undefined;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Opens a new DatabaseSync connection, applies one-time PRAGMAs, and
 * runs any pending migrations.
 */
function createConnection(): DatabaseSync {
  const dbPath = env.DB_PATH;

  // Ensure the parent directory exists (e.g. db/ on first run)
  const dir = path.dirname(path.resolve(dbPath));
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);

  // WAL mode — dramatically better concurrent read performance.
  db.exec("PRAGMA journal_mode = WAL");

  // Foreign key enforcement is per-connection in SQLite and defaults to OFF.
  db.exec("PRAGMA foreign_keys = ON");

  // Run any pending migrations before returning the connection.
  runMigrations(db);

  return db;
}

// ── Singleton ────────────────────────────────────────────────────────────────

/**
 * Returns the application-wide SQLite database connection.
 *
 * In development the connection is cached on `globalThis` to survive
 * Next.js HMR module re-evaluations. In production a module-level
 * variable is sufficient.
 */
export function getDb(): DatabaseSync {
  if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
    if (!globalThis._db) {
      globalThis._db = createConnection();
    }
    return globalThis._db;
  }

  return _productionDb;
}

// Module-level singleton for production.
const _productionDb: DatabaseSync =
  process.env.NODE_ENV !== "development"
    ? createConnection()
    : (null as unknown as DatabaseSync);

