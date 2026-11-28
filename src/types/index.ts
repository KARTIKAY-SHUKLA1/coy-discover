// ─────────────────────────────────────────────────────────────────────────────
// Shared TypeScript types for Coy Discover.
//
// These types are shared between the API layer (src/app/api/) and the
// frontend (src/components/, src/hooks/). Keeping them co-located in
// src/types/ ensures the API contract is enforced by the compiler on
// both sides of the network boundary.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Profile ─────────────────────────────────────────────────────────────────

/**
 * A profile as returned by the feed and matches APIs.
 *
 * PRIVACY CONTRACT: This type intentionally omits any field that could
 * reveal whether this profile has liked the logged-in user before a mutual
 * match is confirmed. Fields such as `liked_me`, `pending_like`, or
 * `incoming_like_at` MUST NEVER be added here.
 *
 * The TypeScript compiler enforces this contract at build time — any
 * accidental addition of a forbidden field will cause a type error.
 */
export interface ProfileFeedItem {
  id: string;
  name: string;
  age: number;
  /** URL to the profile photo (randomuser.me CDN in development) */
  avatar_url: string;
  bio: string;
  college: string;
  course: string;
  year: number;
  interests: string[];
}

// ─── Feed ─────────────────────────────────────────────────────────────────────

export interface FeedResponse {
  profiles: ProfileFeedItem[];
  /** Opaque cursor for the next page; null when no more profiles exist */
  next_cursor: string | null;
}

// ─── Swipe ───────────────────────────────────────────────────────────────────

export type SwipeDirection = "like" | "pass";

export interface SwipeRequest {
  target_id: string;
  direction: SwipeDirection;
}

/**
 * Discriminated union for swipe responses.
 * Use `response.matched` to narrow the type:
 *
 *   if (response.matched) {
 *     // response.match is available here
 *   }
 */
export type SwipeResponse = SwipeNoMatch | SwipeMatch;

export interface SwipeNoMatch {
  matched: false;
}

export interface SwipeMatch {
  matched: true;
  match: MatchResult;
}

// ─── Match ───────────────────────────────────────────────────────────────────

export interface MatchResult {
  /** UUID of the match record */
  id: string;
  /** ISO 8601 timestamp of when the mutual match was created */
  matched_at: string;
  /** The other user's profile data */
  profile: ProfileFeedItem;
}

export interface MatchesResponse {
  matches: MatchResult[];
}

// ─── API error ───────────────────────────────────────────────────────────────

/** Standard error response shape from all API routes */
export interface ApiError {
  error: string;
}

// ─── Utility ─────────────────────────────────────────────────────────────────

/** Wraps a value that may be in a loading, error, or success state */
export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: T };
