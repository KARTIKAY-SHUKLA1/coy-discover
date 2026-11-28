import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";

/**
 * Custom 404 page — rendered by Next.js App Router for unknown routes.
 * Uses the shared app shell (AppHeader + BottomNav from layout).
 */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />

      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-10 text-center">
        {/* Illustration */}
        <div
          aria-hidden="true"
          className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#111111] bg-[#EDE9FF] text-5xl shadow-coy"
        >
          🧭
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-black tracking-tight text-[#111111]">
            Page not found
          </h1>
          <p className="text-sm text-[#6B7280]">
            This page doesn&apos;t exist. Head back to Discover.
          </p>
        </div>

        <Link
          href="/discover"
          className="rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-6 py-2.5 text-sm font-semibold text-white shadow-coy transition-transform active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-2"
        >
          Go to Discover
        </Link>
      </main>
    </div>
  );
}
