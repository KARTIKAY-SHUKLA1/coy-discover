"use client";

/**
 * BottomNav — persistent 4-tab mobile navigation bar.
 *
 * Navigation: Home | Discover | Chats | Profile
 *
 * Active tab style matches app.getcoy.com exactly:
 *   - Hot-pink pill background (#FF3B7F)
 *   - 2px solid black border
 *   - Hard 2px offset neo-brutalist shadow
 *
 * Matches are accessible inside /chats (not a separate tab), consistent
 * with Coy's existing Chats → Matches tab structure.
 *
 * Keyboard: Tab/Shift-Tab to move between tabs, Enter/Space to activate.
 * Screen readers: aria-current="page" on the active link.
 */

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// ─── SVG icons — inline to avoid an icon library dependency ──────────────────

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={active ? "white" : "none"}
      stroke={active ? "white" : "#6B7280"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

function DiscoverIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? "white" : "#6B7280"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polygon
        points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
        fill={active ? "white" : "none"}
        stroke={active ? "white" : "#6B7280"}
      />
    </svg>
  );
}

function ChatsIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={active ? "white" : "none"}
      stroke={active ? "white" : "#6B7280"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? "white" : "#6B7280"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

// ─── Nav items ────────────────────────────────────────────────────────────────

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ active: boolean }>;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home",     href: "/home",     icon: HomeIcon     },
  { label: "Discover", href: "/discover", icon: DiscoverIcon },
  { label: "Chats",    href: "/chats",    icon: ChatsIcon    },
  { label: "Profile",  href: "/profile",  icon: ProfileIcon  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function BottomNav() {
  const pathname = usePathname();

  function isActive(href: string): boolean {
    // Exact match for top-level routes, prefix match for nested routes
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-[#E5E5E5] bg-white"
      style={{ height: "var(--bottom-nav-height)" }}
      aria-label="Main navigation"
    >
      <ul className="m-0 flex h-full list-none items-center justify-around p-0 px-2">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className="group flex flex-col items-center justify-center gap-1 py-1 focus-visible:outline-none"
              >
                {/* Focus ring wraps the whole tab item */}
                <span
                  className="rounded-lg group-focus-visible:ring-2 group-focus-visible:ring-[#FF3B7F] group-focus-visible:ring-offset-1"
                  style={{ display: "contents" }}
                >
                  {/* Icon pill — active gets pink pill + shadow */}
                  <span
                    className="flex h-8 w-12 items-center justify-center rounded-full transition-all duration-150"
                    style={
                      active
                        ? {
                            backgroundColor: "var(--coy-pink)",
                            border: "2px solid #111111",
                            boxShadow: "var(--shadow-coy-sm)",
                          }
                        : undefined
                    }
                  >
                    <Icon active={active} />
                  </span>

                  {/* Label */}
                  <span
                    className="text-[10px] font-medium leading-none transition-colors duration-150"
                    style={{ color: active ? "var(--coy-pink)" : "var(--coy-muted)" }}
                  >
                    {label}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
