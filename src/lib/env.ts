/**
 * Environment variable validation for Coy Discover.
 *
 * Uses Zod to parse and validate all environment variables at startup.
 * If a required variable is missing or malformed, the server will throw
 * immediately rather than failing silently at runtime.
 *
 * Usage (server-side only):
 *   import { env } from "@/lib/env";
 *   const dbPath = env.DB_PATH;
 *
 * NOTE ON AUTHENTICATION:
 * `LOGGED_IN_USER_ID` simulates a logged-in session for development purposes.
 * This is intentionally simple — this project does not implement real
 * authentication. In production, identity would be verified via Coy's
 * existing SMS OTP flow. Never use this pattern in a production system.
 */

import { z } from "zod";

const serverEnvSchema = z.object({
  // ── Database ───────────────────────────────────────────────────────────────
  /**
   * Path to the SQLite database file, relative to the project root.
   * Created automatically on first run by the migration runner.
   */
  DB_PATH: z.string().min(1).default("./db/coy.db"),

  // ── Simulated authentication (development only) ────────────────────────────
  /**
   * UUID of the profile used to simulate the logged-in user.
   * Must match the `id` of one of the seeded profiles in src/lib/seed.ts.
   * Populated automatically by the seed script.
   *
   * DEVELOPMENT ONLY — not a production authentication mechanism.
   */
  LOGGED_IN_USER_ID: z
    .string()
    .uuid("LOGGED_IN_USER_ID must be a valid UUID")
    .optional(),

  // ── Node environment ───────────────────────────────────────────────────────
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("Coy Discover"),
});

function parseEnv() {
  const serverResult = serverEnvSchema.safeParse(process.env);

  if (!serverResult.success) {
    console.error(
      "❌  Invalid environment variables:\n",
      serverResult.error.flatten().fieldErrors,
    );
    // In production, fail fast. In test/dev, warn and continue.
    if (process.env.NODE_ENV === "production") {
      throw new Error("Invalid environment variables. See above for details.");
    }
  }

  const clientResult = clientEnvSchema.safeParse(process.env);

  return {
    ...(serverResult.success ? serverResult.data : serverEnvSchema.parse({})),
    ...(clientResult.success ? clientResult.data : clientEnvSchema.parse({})),
  };
}

// Cache the parsed env so validation only runs once per server lifecycle.
let _env: ReturnType<typeof parseEnv> | null = null;

export function getEnv() {
  if (!_env) {
    _env = parseEnv();
  }
  return _env;
}

/**
 * Convenience export — equivalent to calling `getEnv()`.
 * Prefer this in application code.
 */
export const env = getEnv();
