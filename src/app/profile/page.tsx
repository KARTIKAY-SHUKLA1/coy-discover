import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";

export const metadata: Metadata = {
  title: "Profile",
};

/**
 * Profile — user settings and account management stub.
 *
 * Mirrors the structure of Coy's existing /settings page observed on
 * app.getcoy.com: stacked rounded card rows for each setting, no photo,
 * minimal identity (name + contact only).
 *
 * NOTE ON AUTHENTICATION:
 * The logged-in user is determined by LOGGED_IN_USER_ID in .env.
 * This is a development-only simulation — not a production auth pattern.
 * See src/lib/env.ts for details.
 *
 * Full profile data will be loaded from the database in Milestone 2+.
 */
export default function ProfilePage() {
  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader
        right={
          <button
            className="text-sm font-medium text-[#6B7280] hover:text-[#111111] transition-colors"
            aria-label="Help and feedback"
            disabled
          >
            {/* Help icon */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>
        }
      />

      <main className="flex-1 px-4 py-2 flex flex-col gap-6">
        {/* Page heading */}
        <h1 className="font-black text-3xl text-[#111111] tracking-tight">
          You
        </h1>

        {/* Settings cards */}
        <div className="flex flex-col gap-3">
          {/* First name */}
          <div className="card-surface px-4 py-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm text-[#111111]">First name</p>
              <p className="text-sm text-[#6B7280] mt-0.5">—</p>
            </div>
            <button
              className="text-sm font-semibold text-[#111111] underline underline-offset-2 disabled:opacity-40"
              disabled
            >
              Change
            </button>
          </div>

          {/* Alerts */}
          <div className="card-surface px-4 py-4 flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="font-semibold text-sm text-[#111111]">Alerts</p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                When it&apos;s a match or someone writes to you.
              </p>
            </div>
            {/* Toggle — visual only in M1 */}
            <div
              className="w-11 h-6 rounded-full relative shrink-0 cursor-not-allowed"
              style={{ backgroundColor: "var(--coy-pink)", border: "1px solid #111111" }}
              role="switch"
              aria-checked="true"
              aria-label="Alerts (not yet configurable)"
              aria-disabled="true"
              tabIndex={-1}
            >
              <span
                className="absolute right-0.5 top-0.5 w-5 h-5 rounded-full bg-white"
                style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
              />
            </div>
          </div>

          {/* Invite link */}
          <div className="card-surface px-4 py-4 flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-[#111111]">Invite link</p>
              <p className="text-xs text-[#6B7280] mt-0.5 truncate">
                app.getcoy.com/i/—
              </p>
            </div>
            <button
              className="text-sm font-semibold text-[#111111] underline underline-offset-2 disabled:opacity-40 shrink-0"
              disabled
            >
              Copy
            </button>
          </div>

          {/* Help and feedback */}
          <div className="card-surface px-4 py-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm text-[#111111]">Help and feedback</p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Ask a question, report a problem or a safety concern
              </p>
            </div>
            <span className="text-[#6B7280] text-sm ml-2" aria-hidden="true">›</span>
          </div>
        </div>

        {/* Account actions */}
        <div className="flex items-center gap-4">
          <button className="btn-coy-outline w-auto px-6" disabled>
            Log out
          </button>
          <button
            className="text-sm font-semibold text-red-500 underline underline-offset-2 disabled:opacity-40"
            disabled
          >
            Delete account
          </button>
        </div>

        {/* Legal footer */}
        <footer className="flex flex-wrap gap-x-3 gap-y-1 pb-4">
          {["Terms", "Privacy", "Refunds", "Contact"].map((item) => (
            <span
              key={item}
              className="text-xs text-[#6B7280] underline underline-offset-2 cursor-not-allowed"
            >
              {item}
            </span>
          ))}
          <p className="w-full text-xs text-[#6B7280] mt-1">
            © 2026 Fiquity Technology Pvt Ltd
          </p>
        </footer>
      </main>
    </div>
  );
}
