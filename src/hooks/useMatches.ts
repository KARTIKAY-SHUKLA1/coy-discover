'use client';

/**
 * useMatches – fetches confirmed mutual matches from GET /api/matches.
 *
 * PRIVACY: This hook only reads from the matches endpoint, which only returns
 * confirmed mutual matches. It never reads swipe records directly and never
 * exposes one-sided likes.
 */

import { useCallback, useEffect, useState } from 'react';
import { fetchMatches } from '@/lib/api/client';
import type { MatchResult } from '@/types';

export interface UseMatchesReturn {
  matches: MatchResult[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

export function useMatches(): UseMatchesReturn {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMatches();
      setMatches(data.matches);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load matches.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { matches, isLoading, error, reload: load };
}
