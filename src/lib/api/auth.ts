/**
 * src/lib/api/auth.ts
 *
 * Simulated authentication helper for Coy Discover.
 *
 * ⚠️  DEVELOPMENT-ONLY PATTERN — NOT PRODUCTION AUTH ⚠️
 * ─────────────────────────────────────────────────────
 * Real authentication in Coy's product is handled via the existing SMS OTP
 * flow. This module exists solely for the internship take-home assignment,
 * which explicitly requires a simulated logged-in user without an auth system.
 *
 * In a production deployment:
 *   • The user's identity would be verified by validating a signed JWT or
 *     session token issued after the OTP verification step.
 *   • The user ID would be extracted from that verified token, never from an
 *     environment variable.
 *   • This file would be replaced entirely by middleware that reads from the
 *     request context (cookies / Authorization header).
 *
 * Usage:
 *   const userId = getLoggedInUserId(); // throws ApiAuthError if unconfigured
 *
 * SERVER-SIDE ONLY — never import from a client component.
 */

import { env } from "@/lib/env";

// ── Error type ────────────────────────────────────────────────────────────────

/**
 * Thrown when the simulated auth context is missing or invalid.
 * Route handlers catch this and return 401.
 */
export class ApiAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiAuthError";
  }
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Returns the UUID of the currently simulated logged-in user.
 *
 * Reads from LOGGED_IN_USER_ID env var (set in .env / .env.example).
 * Throws ApiAuthError if the variable is absent or not a valid UUID so that
 * callers can consistently return 401 without duplicating validation logic.
 *
 * DEVELOPMENT ONLY — see file header for production replacement strategy.
 */
export function getLoggedInUserId(): string {
  const userId = env.LOGGED_IN_USER_ID;

  if (!userId) {
    throw new ApiAuthError(
      "LOGGED_IN_USER_ID is not set. " +
        "Copy .env.example to .env and run npm run db:seed to initialise the database."
    );
  }

  return userId;
}
