/**
 * src/app/api/feed/route.ts
 *
 * GET /api/feed
 *
 * Returns a randomised page of discovery profiles for the logged-in user.
 *
 * Query parameters:
 *   limit   — number of profiles per page (1–50, default 10)
 *   cursor  — opaque pagination cursor (last seen profile id)
 *
 * Response (200):
 *   {
 *     profiles: ProfileFeedItem[],
 *     next_cursor: string | null
 *   }
 *
 * Privacy guarantees:
 *   • Profiles who have liked the logged-in user are NEVER filtered out of
 *     the feed. They appear exactly like any other profile.
 *   • The response type (ProfileFeedItem) contains no hint fields such as
 *     liked_me, pending_like or incoming_like_at.
 *   • ORDER BY RANDOM() prevents order-based inference.
 *
 * Errors:
 *   401 — LOGGED_IN_USER_ID not configured (dev setup issue)
 *   500 — unexpected server error (details never leaked)
 */

export const runtime = "nodejs"; // Required: node:sqlite is not available in Edge
export const dynamic = "force-dynamic"; // Always server-render; never statically pre-render

import { type NextRequest } from "next/server";
import { getLoggedInUserId, ApiAuthError } from "@/lib/api/auth";
import { getFeed } from "@/lib/api/discover";
import {
  ok,
  unauthorized,
  handleUnexpectedError,
  badRequest,
} from "@/lib/api/response";

export async function GET(request: NextRequest) {
  try {
    const userId = getLoggedInUserId();

    // ── Parse query params ──────────────────────────────────────────────────
    const { searchParams } = request.nextUrl;

    const rawLimit = searchParams.get("limit");
    let limit = 10;
    if (rawLimit !== null) {
      const parsed = parseInt(rawLimit, 10);
      if (isNaN(parsed) || parsed < 1 || parsed > 50) {
        return badRequest("limit must be an integer between 1 and 50");
      }
      limit = parsed;
    }

    const cursor = searchParams.get("cursor") ?? undefined;

    // ── Fetch feed ──────────────────────────────────────────────────────────
    const result = getFeed({ loggedInUserId: userId, limit, cursor });

    return ok(result);
  } catch (err) {
    if (err instanceof ApiAuthError) {
      return unauthorized(err.message);
    }
    return handleUnexpectedError(err, "feed");
  }
}
