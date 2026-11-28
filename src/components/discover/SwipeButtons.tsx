'use client';

/**
 * SwipeButtons – Like / Pass action buttons below the card stack.
 *
 * - Disabled while a swipe is in-flight or no profile is available.
 * - Neo-brutalist Coy style with press-down shadow effect.
 * - Fully keyboard-accessible (aria-labels, focus-visible rings).
 */

import type { SwipeDirection } from '@/types';

interface SwipeButtonsProps {
  onSwipe: (direction: SwipeDirection) => void;
  isSubmitting: boolean;
  disabled: boolean;
}

export function SwipeButtons({ onSwipe, isSubmitting, disabled }: SwipeButtonsProps) {
  const isDisabled = disabled || isSubmitting;

  const baseClass =
    'flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#111111] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40';

  const activeClass =
    'shadow-coy active:translate-x-[3px] active:translate-y-[3px] active:shadow-none';

  return (
    <div
      className="flex items-center justify-center gap-10 py-2"
      role="group"
      aria-label="Swipe actions"
    >
      {/* Pass button */}
      <button
        type="button"
        aria-label={isSubmitting ? 'Processing…' : 'Pass'}
        className={`${baseClass} ${activeClass} bg-white focus-visible:ring-[#111111]`}
        onClick={() => onSwipe('pass')}
        disabled={isDisabled}
      >
        {/* X icon */}
        <svg
          aria-hidden="true"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[#ef4444]"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Like button */}
      <button
        type="button"
        aria-label={isSubmitting ? 'Processing…' : 'Like'}
        className={`${baseClass} ${activeClass} bg-[#FF3B7F] focus-visible:ring-[#FF3B7F]`}
        onClick={() => onSwipe('like')}
        disabled={isDisabled}
      >
        {/* Heart icon */}
        <svg
          aria-hidden="true"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="white"
          stroke="white"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
    </div>
  );
}
