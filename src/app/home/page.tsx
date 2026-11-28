import type { Metadata } from "next";
import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";

export const metadata: Metadata = {
  title: "Home",
};

/**
 * Home — stub page representing Coy's existing crush-list surface.
 *
 * In the full Coy product, this is where users manage their crush slots.
 * In Coy Discover (this assignment), Home is an additive nav tab that
 * provides context for the new Discover surface alongside existing features.
 *
 * This page will be expanded in future iterations.
 */
export default function HomePage() {
  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader />

      <main className="flex-1 px-4 py-6 flex flex-col gap-6">
        {/* Hero card — mirrors Coy's existing home screen hero */}
        <div className="card-coy overflow-hidden">
          {/* Lavender top section */}
          <div className="bg-[#EDE9FF] px-5 pt-5 pb-4">
            <h1 className="font-black text-2xl text-[#111111] leading-tight tracking-tight">
              Find out if your crush
              <br />
              likes you back{" "}
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="w-3 h-3 rounded-full bg-[#FF3B7F] inline-block mt-1" />
                <span className="w-3 h-3 rounded-full bg-[#FF3B7F] inline-block mt-1" />
              </span>
            </h1>
          </div>

          {/* White bottom section */}
          <div className="bg-white px-5 py-4 flex items-end justify-between gap-4">
            <ol className="flex flex-col gap-2 list-none m-0 p-0">
              {[
                { n: "1", label: "Add them", bg: "#FFE4EE" },
                { n: "2", label: "We notify them anonymously", bg: "#EDE9FF" },
                { n: "3", label: "They add you → Match", bg: "#FFF3B0" },
              ].map(({ n, label, bg }) => (
                <li key={n} className="flex items-center gap-3">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center
                               text-xs font-bold text-[#111111] shrink-0"
                    style={{ backgroundColor: bg }}
                  >
                    {n}
                  </span>
                  <span className="text-sm font-medium text-[#111111]">
                    {label}
                  </span>
                </li>
              ))}
            </ol>

            <button className="btn-coy shrink-0 w-auto px-5 text-sm" disabled>
              Add crushes
            </button>
          </div>
        </div>

        {/* Your crushes — placeholder */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg text-[#111111]">Your crushes</h2>
            <span className="text-xs font-semibold text-[#6B7280] bg-[#F4F3F8] px-2.5 py-1 rounded-full">
              0 / 3
            </span>
          </div>

          <ul className="flex flex-col divide-y divide-[#F4F3F8] list-none m-0 p-0">
            {[1, 2, 3].map((slot) => (
              <li
                key={slot}
                className="flex items-center gap-4 py-3.5 opacity-50"
              >
                <span
                  className="w-11 h-11 rounded-full border-2 border-dashed border-[#D1D5DB]
                             flex items-center justify-center text-[#D1D5DB] text-lg shrink-0"
                >
                  +
                </span>
                <span className="text-sm text-[#6B7280]">Free slot</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Nudge to try Discover */}
        <div className="card-surface px-5 py-4 flex flex-col gap-2">
          <p className="font-semibold text-sm text-[#111111]">
            Don&apos;t have anyone in mind yet?
          </p>
          <p className="text-sm text-[#6B7280]">
            Try Discover to meet new people from your campus or city.
          </p>
          <Link
            href="/discover"
            className="btn-coy mt-1 text-sm w-auto self-start px-5"
          >
            Go to Discover
          </Link>
        </div>
      </main>
    </div>
  );
}
