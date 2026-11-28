/**
 * src/app/api/swipe/route.ts
 *
 * POST /api/swipe
 *
 * Records a like or pass on a profile and returns whether a mutual match
 * was created.
 *
 * Request body (JSON):
 *   { target_id: string, direction: "like" | "pass" }
 *
 * Response (200) — no match:
 *   { matched: false }
 *
 * Response (200) — mutual match created:
 *   {
 *     matched: true,
 *     match: {
 *       id: string,
 *       matched_at: string,          // ISO-8601
 *       profile: ProfileFeedItem     // the matched user's profile
 *     }
 *   }
 *
 * Errors:
 *   400 — validation failure (missing fields, wrong types, self-swipe, bad ID)
 *   401 — LOGGED_IN_USER_ID not configured
 *   409 — swipe already recorded (idempotent — returns previous outcome)
 *   500 — unexpected server error
 *
 * Idempotency: re-sending the same swipe returns the previously recorded
 * outcome rather than an error. This is safe for client retry logic.
 *
 * Transaction safety: match detection + match insertion happen inside a single
 * BEGIN IMMEDIATE transaction, preventing duplicate match rows under concurrent
 * requests.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic"; // Always server-render; never statically pre-render

import { type NextRequest } from "next/server";
import { z } from "zod";
import { getLoggedInUserId, ApiAuthError } from "@/lib/api/auth";
import { recordSwipe, SwipeError } from "@/lib/api/discover";
import {
  ok,
  badRequest,
  unauthorized,
  handleUnexpectedError,
} from "@/lib/api/response";

// ── Request validation schema ─────────────────────────────────────────────────

const swipeRequestSchema = z.object({
  target_id: z
    .string({ required_error: "target_id is required" })
    .uuid("target_id must be a valid UUID"),
  direction: z.enum(["like", "pass"], {
    required_error: "direction is required",
    invalid_type_error: 'direction must be "like" or "pass"',
  }),
});

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const userId = getLoggedInUserId();

    // ── Parse and validate body ─────────────────────────────────────────────
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return badRequest("Request body must be valid JSON");
    }

    const parsed = swipeRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const firstError = parsed.error.errors[0];
      return badRequest(firstError?.message ?? "Invalid request body");
    }

    const { target_id, direction } = parsed.data;

    // ── Business logic ──────────────────────────────────────────────────────
    const result = recordSwipe({
      loggedInUserId: userId,
      targetId: target_id,
      direction,
    });

    return ok(result);
  } catch (err) {
    if (err instanceof ApiAuthError) {
      return unauthorized(err.message);
    }
    if (err instanceof SwipeError) {
      return badRequest(err.message);
    }
    return handleUnexpectedError(err, "swipe");
  }
}
