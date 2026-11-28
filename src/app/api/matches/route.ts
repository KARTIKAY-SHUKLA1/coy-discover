/**
 * src/app/api/matches/route.ts
 *
 * GET /api/matches
 *
 * Returns all confirmed mutual matches for the logged-in user, sorted by
 * most recent match first.
 *
 * Response (200):
 *   {
 *     matches: Array<{
 *       id: string,              // match record UUID
 *       matched_at: string,      // ISO-8601 timestamp
 *       profile: ProfileFeedItem // the other user's public profile
 *     }>
 *   }
 *
 * Privacy guarantees:
 *   • Only rows in the `matches` table are returned. One-sided likes stored
 *     in the `swipes` table are NEVER surfaced here.
 *   • The join resolves which column holds the other user's ID (user1_id or
 *     user2_id) on the server; the client never sees both columns.
 *
 * Errors:
 *   401 — LOGGED_IN_USER_ID not configured
 *   500 — unexpected server error
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic"; // Always server-render; never statically pre-render

import { getLoggedInUserId, ApiAuthError } from "@/lib/api/auth";
import { getMatches } from "@/lib/api/discover";
import { ok, unauthorized, handleUnexpectedError } from "@/lib/api/response";
import type { MatchesResponse } from "@/types";

export async function GET() {
  try {
    const userId = getLoggedInUserId();

    const matches = getMatches({ loggedInUserId: userId });

    const body: MatchesResponse = { matches };
    return ok(body);
  } catch (err) {
    if (err instanceof ApiAuthError) {
      return unauthorized(err.message);
    }
    return handleUnexpectedError(err, "matches");
  }
}
