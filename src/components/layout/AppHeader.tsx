/**
 * AppHeader — persistent top header bar.
 *
 * Renders the coy. wordmark (lowercase bold + hot-pink period)
 * and an optional right-side slot for contextual actions
 * (e.g., a "Done" text link on the buy page, a help icon on Profile).
 *
 * Matches the header observed on app.getcoy.com:
 *   - `coy.` wordmark top-left
 *   - Utility action top-right (context-dependent)
 *   - Minimal white background, no border
 */

import Link from "next/link";

interface AppHeaderProps {
  /** Optional content rendered on the right side of the header */
  right?: React.ReactNode;
  /** Override the default link target for the wordmark */
  logoHref?: string;
}

export default function AppHeader({
  right,
  logoHref = "/discover",
}: AppHeaderProps) {
  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between bg-white px-4"
      style={{ height: "var(--header-height)" }}
      aria-label="Application header"
    >
      {/* coy. wordmark */}
      <Link
        href={logoHref}
        className="flex items-baseline gap-0 focus-visible:outline-none focus-visible:ring-0"
        aria-label="Coy Discover home"
      >
        <span className="font-black text-xl tracking-tighter text-[#111111] leading-none select-none">
          coy
        </span>
        <span
          className="font-black text-xl leading-none select-none"
          style={{ color: "var(--coy-pink)" }}
          aria-hidden="true"
        >
          .
        </span>
      </Link>

      {/* Right slot */}
      {right != null && (
        <div className="flex items-center">{right}</div>
      )}
    </header>
  );
}
