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
 *
 * Keyboard: ArrowRight = Like, ArrowLeft = Pass.
 */

import { useCallback, useEffect, useState } from 'react';
import { useFeed } from '@/hooks/useFeed';
import { CardStack } from '@/components/discover/CardStack';
import { SwipeButtons } from '@/components/discover/SwipeButtons';
import { EmptyFeed } from '@/components/discover/EmptyFeed';
import { DiscoverError } from '@/components/discover/DiscoverError';
import { CardSkeleton } from '@/components/discover/CardSkeleton';
import type { SwipeDirection } from '@/types';

// ─── inline toast (M5 will replace this with a proper MatchModal) ─────────────

function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center"
    >
      <div className="rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-5 py-2 text-sm font-semibold text-white shadow-coy">
        {message}
      </div>
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function DiscoverPage() {
  const { profiles, currentProfile, isLoading, isSubmitting, error, isEmpty, swipe, reload } =
    useFeed();

  // Lightweight inline match toast for M4 (full match modal comes in M5)
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  }, []);

  // ── handle swipe (from card drag or buttons) ───────────────────────────────
  const handleSwipe = useCallback(
    async (_id: string, direction: SwipeDirection) => {
      const result = await swipe(direction);
      if (result?.matched) {
        showToast("🎉 It's a match! Check your chats.");
      }
    },
    [swipe, showToast],
  );

  // ── keyboard shortcut handler ──────────────────────────────────────────────
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if focus is inside an input / button to avoid accidental triggers
      if (['INPUT', 'TEXTAREA', 'BUTTON'].includes((e.target as HTMLElement).tagName)) return;
      if (e.key === 'ArrowRight') {
        void handleSwipe(currentProfile?.id ?? '', 'like');
      } else if (e.key === 'ArrowLeft') {
        void handleSwipe(currentProfile?.id ?? '', 'pass');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentProfile, handleSwipe]);

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Match toast (placeholder for M5 MatchModal) */}
      {toastMessage && <Toast message={toastMessage} />}

      <div className="flex flex-col px-4 pb-4 pt-2" style={{ minHeight: 'calc(100dvh - 56px - 68px)' }}>

        {/* Tagline */}
        <p className="mb-3 text-center text-sm text-[#888]">
          {isLoading
            ? 'Finding people near you…'
            : isEmpty
              ? ''
              : error
                ? ''
                : currentProfile
                  ? "Swipe right to like · left to pass"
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
                  disabled={!currentProfile}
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
