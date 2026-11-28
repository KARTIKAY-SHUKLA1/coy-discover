'use client';

/**
 * MatchListItem – a single row in the Matches list inside Chats.
 *
 * Shows:
 *   • Profile photo (circular, with fallback)
 *   • Name + age
 *   • College
 *   • Match date (friendly relative format)
 *   • A "Say hi" CTA that informs the user messaging is coming soon
 *
 * Privacy: only rendered from confirmed MatchResult objects.
 * No swipe history or admirer information is ever displayed.
 */

import Image from 'next/image';
import type { MatchResult } from '@/types';

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatMatchDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

// ─── component ────────────────────────────────────────────────────────────────

interface MatchListItemProps {
  match: MatchResult;
  onSayHi: (match: MatchResult) => void;
}

export function MatchListItem({ match, onSayHi }: MatchListItemProps) {
  const { profile, matched_at } = match;
  const matchDate = formatMatchDate(matched_at);

  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-[#111111] bg-white px-4 py-3 shadow-coy">
      {/* ── Profile photo ── */}
      <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full border-2 border-[#111111]">
        <Image
          src={profile.avatar_url}
          alt={`${profile.name}'s photo`}
          fill
          sizes="56px"
          className="object-cover"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=FF3B7F&color=fff&size=100`;
          }}
        />
      </div>

      {/* ── Info ── */}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1.5">
          <span className="truncate font-bold text-[#111111]">{profile.name}</span>
          <span className="text-sm text-[#555]">{profile.age}</span>
        </div>
        <p className="truncate text-xs text-[#6B7280]">{profile.college}</p>
        {matchDate && (
          <p className="mt-0.5 text-xs text-[#aaa]">Matched {matchDate}</p>
        )}
      </div>

      {/* ── CTA ── */}
      <button
        type="button"
        onClick={() => onSayHi(match)}
        className="flex-shrink-0 rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-3.5 py-1.5 text-xs font-bold text-white shadow-coy transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-2"
        aria-label={`Say hi to ${profile.name}`}
      >
        Say hi
      </button>
    </div>
  );
}
