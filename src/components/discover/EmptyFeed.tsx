'use client';

/**
 * EmptyFeed – shown when the discovery queue is exhausted.
 */

import Link from 'next/link';

export function EmptyFeed() {
  return (
    <div className="empty-state" role="status" aria-label="No more profiles">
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
        <p className="text-sm text-[#6B7280]">
          Check back later — new people join every day.
        </p>
        <p className="text-sm text-[#6B7280]">
          In the meantime, see who you matched with.
        </p>
      </div>

      <Link href="/chats" className="btn-coy mt-2 w-auto px-6">
        See your matches
      </Link>
    </div>
  );
}
