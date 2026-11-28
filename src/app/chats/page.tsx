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
 * Matches tab: wired to GET /api/matches — only confirmed mutual matches shown.
 * All tab: shows matches inline (the only real data available at this stage).
 * Admirers tab: privacy-safe empty state — one-sided likes are never revealed.
 * Crushes tab: empty state — people you liked who haven't matched back yet.
 *
 * "Say hi" CTA: informs the user that messaging is coming soon (not yet built).
 * This avoids pretending a chat exists when messaging is not implemented.
 */

import { useCallback, useEffect, useState } from "react";
import AppHeader from "@/components/layout/AppHeader";
import { MatchesList } from "@/components/chats/MatchesList";
import Link from "next/link";
import type { MatchResult } from "@/types";

// ─── Types ───────────────────────────────────────────────────────────────────

type ChatTab = "all" | "matches" | "admirers" | "crushes";

// ─── "Coming soon" nudge toast ───────────────────────────────────────────────

function ComingSoonToast({
  name,
  onClose,
}: {
  name: string;
  onClose: () => void;
}) {
  // Auto-dismiss after 3 s
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
    >
      <div className="flex flex-col gap-1 rounded-2xl border-2 border-[#111111] bg-white px-5 py-4 shadow-coy">
        <p className="font-bold text-[#111111]">
          You matched with {name}! 🎉
        </p>
        <p className="text-sm text-[#6B7280]">
          Messaging is coming soon. For now, celebrate the match!
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-1 self-start text-xs font-semibold text-[#FF3B7F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-1"
        >
          Got it
        </button>
      </div>
    </div>
  );
}

// ─── Admirers tab content (privacy-safe) ─────────────────────────────────────

function AdmirersEmptyState() {
  return (
    <div className="empty-state">
      <span aria-hidden className="text-5xl">🔒</span>
      <p className="font-semibold text-[#111111]">Admirers stay hidden</p>
      <p className="max-w-xs text-sm text-[#6B7280]">
        People who like you appear anonymously here. You&apos;ll only find out
        who they are if it becomes a mutual match.
      </p>
    </div>
  );
}

// ─── Crushes tab content ──────────────────────────────────────────────────────

function CrushesEmptyState() {
  return (
    <div className="empty-state">
      <span aria-hidden className="text-5xl">💭</span>
      <p className="font-semibold text-[#111111]">No crushes yet</p>
      <p className="max-w-xs text-sm text-[#6B7280]">
        People you&apos;ve liked will show up here once you get a mutual match.
      </p>
      <Link
        href="/discover"
        className="mt-1 inline-block rounded-full border-2 border-[#111111] bg-[#FF3B7F] px-5 py-2 text-sm font-semibold text-white shadow-coy transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B7F] focus-visible:ring-offset-2"
      >
        Go to Discover
      </Link>
    </div>
  );
}

// ─── All tab content ──────────────────────────────────────────────────────────

function AllTabContent({ onSayHi }: { onSayHi: (m: MatchResult) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {/* Matches sub-section */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#aaa]">
          Matches
        </p>
        <MatchesList onSayHi={onSayHi} />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TABS: { id: ChatTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "matches", label: "Matches" },
  { id: "admirers", label: "Admirers" },
  { id: "crushes", label: "Crushes" },
];

export default function ChatsPage() {
  const [activeTab, setActiveTab] = useState<ChatTab>("all");
  const [sayHiMatch, setSayHiMatch] = useState<MatchResult | null>(null);

  const handleSayHi = useCallback((match: MatchResult) => {
    setSayHiMatch(match);
  }, []);

  const dismissToast = useCallback(() => {
    setSayHiMatch(null);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />

      {/* "Coming soon" toast */}
      {sayHiMatch && (
        <ComingSoonToast
          name={sayHiMatch.profile.name}
          onClose={dismissToast}
        />
      )}

      {/* Page heading */}
      <div className="px-4 pb-3 pt-2">
        <h1 className="text-3xl font-black tracking-tight text-[#111111]">
          Chats
        </h1>
      </div>

      {/* ── Tab filter pills ── */}
      <div
        className="flex gap-2 overflow-x-auto px-4 pb-4"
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

      {/* ── Tab panel ── */}
      <div
        id={`tabpanel-${activeTab}`}
        role="tabpanel"
        aria-label={TABS.find((t) => t.id === activeTab)?.label}
        className="flex-1 px-4 pb-6"
      >
        {activeTab === "all" && <AllTabContent onSayHi={handleSayHi} />}

        {activeTab === "matches" && <MatchesList onSayHi={handleSayHi} />}

        {activeTab === "admirers" && <AdmirersEmptyState />}

        {activeTab === "crushes" && <CrushesEmptyState />}
      </div>
    </div>
  );
}
