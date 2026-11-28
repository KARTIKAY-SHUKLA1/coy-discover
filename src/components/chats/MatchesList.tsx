'use client';

/**
 * MatchesList – renders the confirmed matches panel inside Chats.
 *
 * Uses useMatches (GET /api/matches) — only confirmed mutual matches are shown.
 * Loading, error, empty and retry states are all handled.
 *
 * PRIVACY: This component never reads swipe data directly.
 * One-sided likes are impossible to surface from this component because
 * GET /api/matches only returns rows from the matches table.
 */

import { useMatches } from '@/hooks/useMatches';
import { MatchListItem } from './MatchListItem';
import type { MatchResult } from '@/types';

interface MatchesListProps {
  onSayHi: (match: MatchResult) => void;
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function MatchSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-[#e5e5e5] bg-white px-4 py-3">
      <div className="h-14 w-14 flex-shrink-0 animate-pulse rounded-full bg-[#E9E8EF]" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="h-4 w-28 animate-pulse rounded-full bg-[#E9E8EF]" />
        <div className="h-3 w-40 animate-pulse rounded-full bg-[#E9E8EF]" />
      </div>
      <div className="h-7 w-16 animate-pulse rounded-full bg-[#E9E8EF]" />
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function MatchesList({ onSayHi }: MatchesListProps) {
  const { matches, isLoading, error, reload } = useMatches();

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3" aria-label="Loading matches…" aria-busy="true">
        <MatchSkeleton />
        <MatchSkeleton />
        <MatchSkeleton />
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="empty-state">
        <span aria-hidden className="text-4xl">😕</span>
        <p className="font-semibold text-[#111111]">Couldn&apos;t load matches</p>
        <p className="text-sm text-[#6B7280]">{error}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-1 rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-5 py-2 text-sm font-semibold text-white shadow-coy transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    );
  }

  // ── Empty ────────────────────────────────────────────────────────────────────
  if (matches.length === 0) {
    return (
      <div className="empty-state">
        <span aria-hidden className="text-5xl">🌸</span>
        <p className="font-semibold text-[#111111]">No matches yet</p>
        <p className="max-w-xs text-sm text-[#6B7280]">
          When you both like each other in Discover, it&apos;s a match and they&apos;ll appear here.
        </p>
        <a
          href="/discover"
          className="mt-1 inline-block rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-5 py-2 text-sm font-semibold text-white shadow-coy transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-2"
        >
          Start discovering
        </a>
      </div>
    );
  }

  // ── Matches list ─────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-medium uppercase tracking-wide text-[#aaa]">
        {matches.length} mutual match{matches.length !== 1 ? 'es' : ''}
      </p>
      <ul className="flex flex-col gap-3 list-none p-0 m-0" aria-label="Mutual matches">
        {matches.map((match) => (
          <li key={match.id}>
            <MatchListItem match={match} onSayHi={onSayHi} />
          </li>
        ))}
      </ul>
    </div>
  );
}
