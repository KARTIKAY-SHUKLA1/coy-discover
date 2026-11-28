/**
 * src/instrumentation.ts
 *
 * Next.js instrumentation hook — runs once on server startup before any
 * requests are handled.
 *
 * We use this to initialise the database (open connection, run migrations,
 * seed development data) so the app is ready for the first API call.
 *
 * The `next_runtime === 'nodejs'` guard ensures this only runs in the
 * Node.js runtime, not in the Edge runtime which cannot use better-sqlite3.
 *
 * Next.js docs: https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 *
 * NOTE: This file must be at the root of the `src/` directory (or project
 * root if no `src/` dir). The file is opt-in — Next.js only loads it when
 * `experimental.instrumentationHook` is enabled in next.config (not needed
 * in Next.js 14.2+ where it is stable).
 */

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Dynamic imports keep better-sqlite3 out of the Edge bundle entirely.
    const { getDb } = await import("./lib/db");
    const { seed } = await import("./lib/seed");

    const db = getDb(); // opens connection, runs migrations
    seed(db); // idempotent — safe to run on every restart
  }
}
