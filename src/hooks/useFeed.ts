'use client';

/**
 * useFeed – manages the discovery feed queue and swipe submission.
 *
 * Responsibilities:
 * - Fetches profiles from GET /api/feed with pagination.
 * - Exposes the current top profile.
 * - Calls POST /api/swipe and advances the queue.
 * - Pre-fetches the next page when the queue runs low (≤ 3 remaining).
 * - Guards against duplicate swipe submissions with isSubmitting.
 * - Returns SwipeResponse so the caller can react to matches (M5).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchFeed, postSwipe } from '@/lib/api/client';
import type { ProfileFeedItem, SwipeDirection, SwipeResponse } from '@/types';

// ─── types ───────────────────────────────────────────────────────────────────

export interface UseFeedReturn {
  /** Ordered queue of upcoming profiles. Index 0 is current top. */
  profiles: ProfileFeedItem[];
  /** Convenience alias for profiles[0] */
  currentProfile: ProfileFeedItem | null;
  /** True while the initial page is loading */
  isLoading: boolean;
  /** True while a swipe request is in-flight */
  isSubmitting: boolean;
  /** Error message, if any */
  error: string | null;
  /** True when feed is exhausted and no more pages exist */
  isEmpty: boolean;
  /** Call to swipe on the current top profile */
  swipe: (direction: SwipeDirection) => Promise<SwipeResponse | null>;
  /** Re-fetch from scratch (clear queue) */
  reload: () => void;
}

const PAGE_SIZE = 10;
const PREFETCH_THRESHOLD = 3; // fetch next page when this many profiles remain

// ─── hook ────────────────────────────────────────────────────────────────────

export function useFeed(): UseFeedReturn {
  const [profiles, setProfiles] = useState<ProfileFeedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);

  // Pagination cursor — stored in a ref so it doesn't retrigger effects
  const nextCursor = useRef<string | null>(null);
  const isFetchingMore = useRef(false);
  const reloadKey = useRef(0);

  // ── load a page and append to queue ────────────────────────────────────────
  const loadPage = useCallback(
    async (cursor: string | null, replace: boolean) => {
      if (isFetchingMore.current) return;
      isFetchingMore.current = true;
      try {
        const data = await fetchFeed(PAGE_SIZE, cursor);
        nextCursor.current = data.next_cursor ?? null;
        if (replace) {
          setProfiles(data.profiles);
          if (data.profiles.length === 0) setIsEmpty(true);
        } else {
          setProfiles((prev) => {
            const newItems = data.profiles.filter(
              (p) => !prev.some((x) => x.id === p.id),
            );
            return [...prev, ...newItems];
          });
          if (data.profiles.length === 0 && !nextCursor.current) {
            // Will be handled after queue drains
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profiles');
      } finally {
        isFetchingMore.current = false;
        setIsLoading(false);
      }
    },
    [],
  );

  // ── initial load & reload ───────────────────────────────────────────────────
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setIsEmpty(false);
    nextCursor.current = null;
    isFetchingMore.current = false;
    loadPage(null, true);
  }, [loadPage, reloadKey.current]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── pre-fetch when queue runs low ───────────────────────────────────────────
  useEffect(() => {
    if (
      !isLoading &&
      profiles.length > 0 &&
      profiles.length <= PREFETCH_THRESHOLD &&
      nextCursor.current &&
      !isFetchingMore.current
    ) {
      loadPage(nextCursor.current, false);
    }
  }, [profiles.length, isLoading, loadPage]);

  // ── swipe ───────────────────────────────────────────────────────────────────
  const swipe = useCallback(
    async (direction: SwipeDirection): Promise<SwipeResponse | null> => {
      const current = profiles[0];
      if (!current || isSubmitting) return null;

      setIsSubmitting(true);
      try {
        const response = await postSwipe(current.id, direction);
        // Advance the queue
        setProfiles((prev) => {
          const next = prev.slice(1);
          // If queue is now empty and no more pages, mark done
          if (next.length === 0 && !nextCursor.current) {
            setIsEmpty(true);
          }
          return next;
        });
        return response;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to record swipe. Please try again.',
        );
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [profiles, isSubmitting],
  );

  // ── reload ──────────────────────────────────────────────────────────────────
  const reload = useCallback(() => {
    reloadKey.current += 1;
    setProfiles([]);
    setIsEmpty(false);
    setError(null);
    nextCursor.current = null;
    isFetchingMore.current = false;
    setIsLoading(true);
    loadPage(null, true);
  }, [loadPage]);

  return {
    profiles,
    currentProfile: profiles[0] ?? null,
    isLoading,
    isSubmitting,
    error,
    isEmpty,
    swipe,
    reload,
  };
}
