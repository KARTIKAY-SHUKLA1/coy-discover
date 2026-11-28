"use client";

/**
 * Chats — combined messaging hub.
 *
 * Four filter tabs matching Coy's existing Chats screen structure:
 *   All | Matches | Admirers | Crushes
 *
 * Per the assignment requirements, Matches are accessible INSIDE this Chats
 * screen via the "Matches" tab — not as a separate bottom-nav destination.
 *
 * Current state: Milestone 1 shell — tab UI and empty states are rendered.
 * Real data will be wired from GET /api/matches in Milestone 7.
 *
 * "Admirers" and "Crushes" tabs are present for consistency with Coy's
 * design language and to leave room for future feature expansion.
 */

import { useState } from "react";
import AppHeader from "@/components/layout/AppHeader";
import Link from "next/link";

type ChatTab = "all" | "matches" | "admirers" | "crushes";

interface TabConfig {
  id: ChatTab;
  label: string;
  emptyHeading: string;
  emptyBody: string;
  cta?: { label: string; href: string };
}

const TABS: TabConfig[] = [
  {
    id: "all",
    label: "All",
    emptyHeading: "No chats yet",
    emptyBody:
      "When you get a mutual match from Discover, you can talk here.",
    cta: { label: "Go to Discover", href: "/discover" },
  },
  {
    id: "matches",
    label: "Matches",
    emptyHeading: "No matches yet",
    emptyBody:
      "When you both like each other in Discover, it\u2019s a match and you can chat here.",
    cta: { label: "Start discovering", href: "/discover" },
  },
  {
    id: "admirers",
    label: "Admirers",
    emptyHeading: "No admirers yet",
    emptyBody:
      "People who like you anonymously can message here. You\u2019ll know who they are only if you match.",
  },
  {
    id: "crushes",
    label: "Crushes",
    emptyHeading: "No crushes yet",
    emptyBody:
      "People you\u2019ve liked will appear here once you have a match.",
    cta: { label: "Go to Discover", href: "/discover" },
  },
];

export default function ChatsPage() {
  const [activeTab, setActiveTab] = useState<ChatTab>("all");

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader />

      {/* Page heading */}
      <div className="px-4 pt-2 pb-3">
        <h1 className="font-black text-3xl text-[#111111] tracking-tight">
          Chats
        </h1>
      </div>

      {/* ── Tab filter pills ────────────────────────────────────────────────── */}
      <div
        className="px-4 pb-4 flex gap-2 overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
        role="tablist"
        aria-label="Chat filters"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`tabpanel-${id}`}
            onClick={() => setActiveTab(id)}
            className={activeTab === id ? "tab-coy-active" : "tab-coy"}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Tab panel — empty state ─────────────────────────────────────────── */}
      <div
        id={`tabpanel-${activeTab}`}
        role="tabpanel"
        aria-label={currentTab.label}
        className="flex-1 px-4"
      >
        <div className="empty-state">
          <p className="font-semibold text-base text-[#111111]">
            {currentTab.emptyHeading}
          </p>
          <p className="text-sm text-[#6B7280] max-w-xs">{currentTab.emptyBody}</p>

          {currentTab.cta && (
            <Link href={currentTab.cta.href} className="btn-coy mt-2 w-auto px-6">
              {currentTab.cta.label}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
