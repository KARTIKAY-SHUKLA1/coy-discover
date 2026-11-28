import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";

export const metadata: Metadata = {
  title: "Discover",
};

/**
 * Discover — the main swipe-based discovery surface.
 *
 * This page is the centrepiece of the Coy Discover feature module.
 * It renders a swipeable card stack backed by /api/feed.
 *
 * Current state: Milestone 1 shell — layout and structure are in place.
 * The SwipeCard and CardStack components will be wired in Milestone 5.
 *
 * User flow (implemented in M5+):
 *   1. Feed loads from GET /api/feed
 *   2. Top card is draggable (Framer Motion gesture)
 *   3. Right drag / ♥ button  → POST /api/swipe { direction: "like" }
 *   4. Left  drag / ✕ button  → POST /api/swipe { direction: "pass" }
 *   5. Mutual like → MatchModal appears
 *   6. Feed exhausted → EmptyFeed component
 */
export default function DiscoverPage() {
  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader />

      {/* ── Card stack area ───────────────────────────────────────────────── */}
      <div
        className="flex-1 flex flex-col items-center justify-center gap-6 px-4"
        aria-label="Profile card stack"
      >
        {/* Profile card placeholder — replaced by CardStack in M5 */}
        <div
          className="relative w-full max-w-sm"
          style={{ aspectRatio: "3 / 4.2" }}
        >
          {/* Ghost cards (depth illusion) */}
          <div
            className="absolute inset-0 rounded-3xl bg-[#F4F3F8] border-2 border-[#E5E5E5]"
            style={{ transform: "translate(6px, 6px)" }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 rounded-3xl bg-[#F4F3F8] border-2 border-[#E5E5E5]"
            style={{ transform: "translate(3px, 3px)" }}
            aria-hidden="true"
          />

          {/* Top (interactive) card — will be SwipeCard component in M5 */}
          <div className="absolute inset-0 rounded-3xl bg-[#F4F3F8] border-2 border-[#111111] shadow-coy flex flex-col items-center justify-center gap-3 px-6">
            {/* Avatar placeholder */}
            <div
              className="w-20 h-20 rounded-full bg-[#EDE9FF] border-2 border-[#111111]
                         flex items-center justify-center"
            >
              <span className="text-3xl" aria-hidden="true">
                👤
              </span>
            </div>
            <div className="text-center space-y-1">
              <p className="font-bold text-lg text-[#111111]">
                Profiles load here
              </p>
              <p className="text-sm text-[#6B7280]">
                Swipe right to like · Swipe left to pass
              </p>
              <p className="text-xs text-[#6B7280] mt-2">
                Don&apos;t worry, they won&apos;t know unless it&apos;s a match.
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons — will trigger swipe in M5 */}
        <div
          className="flex items-center justify-center gap-6"
          role="group"
          aria-label="Swipe actions"
        >
          {/* Pass button */}
          <button
            className="w-16 h-16 rounded-full bg-white border-2 border-[#111111] shadow-coy
                       flex items-center justify-center transition-transform
                       active:translate-x-[2px] active:translate-y-[2px]
                       disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Pass"
            disabled
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#111111"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {/* Like button */}
          <button
            className="w-16 h-16 rounded-full bg-[#FF3B7F] border-2 border-[#111111] shadow-coy
                       flex items-center justify-center transition-transform
                       active:translate-x-[2px] active:translate-y-[2px]
                       disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Like"
            disabled
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="white"
              stroke="white"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
