/**
 * scripts/migrate.ts
 *
 * CLI runner — applies pending database migrations.
 * Usage: npm run db:migrate
 */

import { DatabaseSync } from "../src/lib/db/sqlite-adapter";
import path from "path";
import { runMigrations } from "../src/lib/db/migrate";

const dbPath = process.env.DB_PATH ?? path.join(process.cwd(), "db", "coy.db");

console.log(`[migrate] Database: ${dbPath}`);

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

runMigrations(db);

db.close();
console.log("[migrate] Done.");
