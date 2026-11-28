'use client';

/**
 * Discover page – interactive swipe-based discovery UI.
 *
 * Layout (top → bottom):
 *   AppHeader (from layout)
 *   ┌──────────────────────────┐
 *   │  Tagline / hint          │
 *   │  CardStack / skeleton /  │
 *   │  EmptyFeed / Error       │
 *   │  SwipeButtons            │
 *   │  Keyboard hint           │
 *   └──────────────────────────┘
 *   BottomNav (from layout)
 *   MatchModal (portal, above everything)
 *
 * Keyboard: ArrowRight = Like, ArrowLeft = Pass, Escape = close modal.
 */

import { useCallback, useEffect, useState } from 'react';
import { useFeed } from '@/hooks/useFeed';
import { CardStack } from '@/components/discover/CardStack';
import { SwipeButtons } from '@/components/discover/SwipeButtons';
import { EmptyFeed } from '@/components/discover/EmptyFeed';
import { DiscoverError } from '@/components/discover/DiscoverError';
import { CardSkeleton } from '@/components/discover/CardSkeleton';
import { MatchModal } from '@/components/discover/MatchModal';
import type { MatchResult, SwipeDirection } from '@/types';

// ─── page ─────────────────────────────────────────────────────────────────────

export default function DiscoverPage() {
  const { profiles, currentProfile, isLoading, isSubmitting, error, isEmpty, swipe, reload } =
    useFeed();

  // ── Match modal state ─────────────────────────────────────────────────────
  // Tracks the current match result to show in the modal.
  // null = modal closed; MatchResult = modal open with that match data.
  const [pendingMatch, setPendingMatch] = useState<MatchResult | null>(null);
  const isModalOpen = pendingMatch !== null;

  const closeModal = useCallback(() => {
    setPendingMatch(null);
  }, []);

  // ── handle swipe (from card drag or buttons) ─────────────────────────────
  const handleSwipe = useCallback(
    async (_id: string, direction: SwipeDirection) => {
      // Prevent new swipes while modal is open (guards against keyboard events)
      if (isModalOpen) return;

      const result = await swipe(direction);
      if (result?.matched) {
        // Open modal with the match data returned by the API
        // We guard against duplicate modal openings: if pendingMatch is already
        // set (shouldn't happen since isModalOpen blocks re-entry), we ignore.
        setPendingMatch((prev) => prev ?? result.match);
      }
    },
    [swipe, isModalOpen],
  );

  // ── keyboard shortcut handler ────────────────────────────────────────────
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      // Ignore if focus is inside an input / button to avoid accidental triggers
      if (['INPUT', 'TEXTAREA', 'BUTTON'].includes(tag)) return;
      if (e.key === 'ArrowRight') {
        void handleSwipe(currentProfile?.id ?? '', 'like');
      } else if (e.key === 'ArrowLeft') {
        void handleSwipe(currentProfile?.id ?? '', 'pass');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentProfile, handleSwipe]);

  // ── render ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Match modal (rendered above everything) ── */}
      <MatchModal
        match={pendingMatch}
        isOpen={isModalOpen}
        onClose={closeModal}
      />

      <div className="flex flex-col px-4 pb-4 pt-2" style={{ minHeight: 'calc(100dvh - var(--header-height) - var(--bottom-nav-height))' }}>

        {/* Tagline */}
        <p className="mb-3 text-center text-sm text-[#888]">
          {isLoading
            ? 'Finding people near you…'
            : isEmpty
              ? ''
              : error
                ? ''
                : currentProfile
                  ? 'Swipe right to like · left to pass'
                  : ''}
        </p>

        {/* Main content area */}
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          {isLoading ? (
            /* Loading skeleton */
            <div className="w-full">
              <CardSkeleton />
              <div className="mt-6">
                <div className="flex items-center justify-center gap-10 py-2">
                  <div className="h-16 w-16 animate-pulse rounded-full border-2 border-[#e5e5e5] bg-[#F4F3F8]" />
                  <div className="h-16 w-16 animate-pulse rounded-full border-2 border-[#e5e5e5] bg-[#F4F3F8]" />
                </div>
              </div>
            </div>
          ) : error ? (
            /* Error state */
            <DiscoverError message={error} onRetry={reload} />
          ) : isEmpty ? (
            /* Empty feed state */
            <EmptyFeed />
          ) : (
            /* Card stack + action buttons */
            <div className="w-full">
              <CardStack
                profiles={profiles}
                onSwipe={handleSwipe}
                isSubmitting={isSubmitting}
              />

              <div className="mt-6">
                <SwipeButtons
                  onSwipe={(direction) =>
                    void handleSwipe(currentProfile?.id ?? '', direction)
                  }
                  isSubmitting={isSubmitting}
                  disabled={!currentProfile || isModalOpen}
                />
              </div>

              {/* Keyboard hint – visible only on non-touch devices */}
              <p className="mt-3 hidden text-center text-xs text-[#aaa] md:block" aria-hidden="true">
                ← Pass &nbsp;·&nbsp; Like →
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
