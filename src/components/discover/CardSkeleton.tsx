'use client';

/**
 * CardSkeleton – animated placeholder shown during initial feed load.
 */

export function CardSkeleton() {
  return (
    <div className="relative w-full" style={{ height: '460px' }}>
      {/* Ghost cards behind */}
      <div
        className="absolute inset-0 rounded-3xl border-2 border-[#e5e5e5] bg-[#F4F3F8]"
        style={{ transform: 'scale(0.90) translateY(24px)', zIndex: 8 }}
        aria-hidden
      />
      <div
        className="absolute inset-0 rounded-3xl border-2 border-[#e5e5e5] bg-[#F4F3F8]"
        style={{ transform: 'scale(0.95) translateY(12px)', zIndex: 9 }}
        aria-hidden
      />

      {/* Top skeleton card */}
      <div
        className="absolute inset-0 overflow-hidden rounded-3xl border-2 border-[#e5e5e5] bg-white shadow-coy"
        style={{ zIndex: 10 }}
        aria-label="Loading profiles…"
        role="status"
      >
        {/* Photo area */}
        <div className="h-[62%] w-full animate-pulse bg-[#E9E8EF]" />

        {/* Info area */}
        <div className="flex flex-col gap-3 px-4 py-3">
          <div className="flex gap-2">
            <div className="h-5 w-32 animate-pulse rounded-full bg-[#E9E8EF]" />
            <div className="h-5 w-8 animate-pulse rounded-full bg-[#E9E8EF]" />
          </div>
          <div className="h-4 w-48 animate-pulse rounded-full bg-[#E9E8EF]" />
          <div className="h-4 w-56 animate-pulse rounded-full bg-[#E9E8EF]" />
          <div className="mt-1 flex gap-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-5 w-16 animate-pulse rounded-full bg-[#E9E8EF]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
