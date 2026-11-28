/**
 * Typed API client for Coy Discover.
 * Thin wrappers around fetch — no external HTTP libraries needed.
 */

import type {
  FeedResponse,
  SwipeDirection,
  SwipeResponse,
  MatchesResponse,
} from '@/types';

// ─── helpers ────────────────────────────────────────────────────────────────

class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function safeJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // ignore parse failure
    }
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}

// ─── public functions ────────────────────────────────────────────────────────

/**
 * Fetch a page of discovery profiles.
 * @param limit  Number of profiles per page (default 10).
 * @param cursor Pagination cursor returned by a previous call.
 */
export async function fetchFeed(
  limit = 10,
  cursor?: string | null,
): Promise<FeedResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  const res = await fetch(`/api/feed?${params.toString()}`, {
    // No-store so we always get fresh results after a swipe
    cache: 'no-store',
  });
  return safeJson<FeedResponse>(res);
}

/**
 * Record a swipe action (like or pass).
 * Returns whether the swipe created a mutual match.
 */
export async function postSwipe(
  target_id: string,
  direction: SwipeDirection,
): Promise<SwipeResponse> {
  const res = await fetch('/api/swipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ target_id, direction }),
  });
  return safeJson<SwipeResponse>(res);
}

/**
 * Fetch all confirmed mutual matches for the logged-in user.
 */
export async function fetchMatches(): Promise<MatchesResponse> {
  const res = await fetch('/api/matches', { cache: 'no-store' });
  return safeJson<MatchesResponse>(res);
}

export { ApiError };
