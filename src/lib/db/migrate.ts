/**
 * src/lib/db/migrate.ts
 *
 * Migration runner for Coy Discover.
 *
 * Reads every *.sql file from db/migrations/ (sorted alphabetically, so
 * migrations are applied in filename order), checks whether it has already
 * been applied by looking it up in the `_migrations` meta-table, and runs
 * any that are new — all inside a single transaction per file.
 *
 * Uses Node.js 22 built-in `node:sqlite` (DatabaseSync) — no native
 * compilation required. The API is intentionally similar to better-sqlite3.
 *
 * SERVER-SIDE ONLY — never import this from a client component.
 */

import { DatabaseSync } from "./sqlite-adapter";
import fs from "fs";
import path from "path";

/**
 * Ensures the `_migrations` meta-table exists, then applies every *.sql
 * file found in db/migrations/ that has not yet been recorded there.
 *
 * Safe to call multiple times — already-applied migrations are silently
 * skipped, so calling this on startup is idempotent.
 */
export function runMigrations(db: DatabaseSync): void {
  // The meta-table may not exist yet on a brand-new database.
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name       TEXT NOT NULL PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );
  `);

  const migrationsDir = path.join(process.cwd(), "db", "migrations");

  if (!fs.existsSync(migrationsDir)) {
    console.warn(
      `[migrate] Migrations directory not found at ${migrationsDir}. Skipping.`
    );
    return;
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort(); // lexicographic = chronological for 001_, 002_, … naming

  for (const file of files) {
    const alreadyApplied = db
      .prepare("SELECT name FROM _migrations WHERE name = ?")
      .get(file) as { name: string } | undefined;

    if (alreadyApplied) {
      console.log(`[migrate]   Already applied: ${file}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");

    // Run the migration and record it atomically.
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(sql);
      db.prepare("INSERT INTO _migrations (name) VALUES (?)").run(file);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }

    console.log(`[migrate] ✓ Applied: ${file}`);
  }
}
