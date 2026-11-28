'use client';

/**
 * EmptyFeed – shown when the discovery queue is exhausted.
 */

import Link from 'next/link';

export function EmptyFeed() {
  return (
    <div className="empty-state flex flex-col items-center gap-5 px-6 py-10 text-center">
      {/* Illustration */}
      <div
        aria-hidden="true"
        className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#111111] bg-[#EDE9FF] text-5xl shadow-coy"
      >
        🌸
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold text-[#111111]">
          You&apos;ve seen everyone for now
        </h2>
        <p className="text-sm text-[#666]">
          Check back later — new people join every day.
        </p>
        <p className="text-sm text-[#666]">
          In the meantime, see who you matched with.
        </p>
      </div>

      <Link
        href="/chats"
        className="btn-coy mt-2 inline-block rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-6 py-2.5 text-sm font-semibold text-white shadow-coy transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
      >
        See your matches
      </Link>
    </div>
  );
}
