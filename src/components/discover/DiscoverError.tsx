'use client';

/**
 * DiscoverError – shown when fetching profiles fails.
 */

interface DiscoverErrorProps {
  message?: string;
  onRetry: () => void;
}

export function DiscoverError({ message, onRetry }: DiscoverErrorProps) {
  return (
    <div className="empty-state flex flex-col items-center gap-5 px-6 py-10 text-center">
      <div
        aria-hidden="true"
        className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFE9E9] text-5xl shadow-coy"
      >
        😕
      </div>

      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-bold text-[#111111]">
          Something went wrong
        </h2>
        <p className="text-sm text-[#666]">
          {message ?? 'Could not load profiles. Please try again.'}
        </p>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="btn-coy mt-2 rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-6 py-2.5 text-sm font-semibold text-white shadow-coy transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
      >
        Try again
      </button>
    </div>
  );
}
