/**
 * scripts/seed.ts
 *
 * CLI runner — seeds the database with mock profiles and pre-seeded likes.
 * Usage: npm run db:seed
 *
 * Runs migrations first so the script works on a fresh database.
 */

import { DatabaseSync } from "../src/lib/db/sqlite-adapter";
import path from "path";
import { runMigrations } from "../src/lib/db/migrate";
import { seed, LOGGED_IN_USER_ID } from "../src/lib/seed";

const dbPath = process.env.DB_PATH ?? path.join(process.cwd(), "db", "coy.db");

console.log(`[seed] Database: ${dbPath}`);
console.log(`[seed] Logged-in user UUID: ${LOGGED_IN_USER_ID}`);

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

runMigrations(db); // idempotent — safe even if already run
seed(db); // idempotent — INSERT OR IGNORE

db.close();
console.log("[seed] Done.");
