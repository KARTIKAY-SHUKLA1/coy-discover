'use client';

/**
 * DiscoverError – shown when fetching profiles fails.
 * role="alert" announces the error to screen readers immediately.
 */

interface DiscoverErrorProps {
  message?: string;
  onRetry: () => void;
}

export function DiscoverError({ message, onRetry }: DiscoverErrorProps) {
  return (
    <div className="empty-state" role="alert" aria-live="assertive">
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
        <p className="text-sm text-[#6B7280]">
          {message ?? 'Could not load profiles. Please try again.'}
        </p>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="btn-coy mt-2 w-auto px-6"
      >
        Try again
      </button>
    </div>
  );
}
