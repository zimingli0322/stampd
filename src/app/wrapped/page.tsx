"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeArchetype } from "@/lib/archetypes";
import { computeDisplayScores } from "@/lib/ranking";
import type { AppState, UserPlaceRating, Place } from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";
import HeatprintMap from "@/components/wrapped/HeatprintMap";

/* ─── Archetype copy ─── */

const ARCHETYPE_META: Record<string, { tagline: string }> = {
  "Hidden-Gem Maximalist": {
    tagline:
      "Tourist traps? Hard pass. Your map is full of side streets and secret spots.",
  },
  "Cafe Cartographer": {
    tagline:
      "If it has wifi, oat milk, and natural light — you've already been.",
  },
  "Viewpoint Collector": {
    tagline:
      "You chase skylines and golden hours. Every view is worth the climb.",
  },
  "Hawker Loyalist": {
    tagline:
      "You know which stall, which dish, which uncle. This is devotion.",
  },
  "Museum Drifter": {
    tagline: "Art, history, quiet corners. You see what others rush past.",
  },
  "Chaos Romantic": {
    tagline:
      "Midnight plans, wrong turns, best memories. You thrive in beautiful chaos.",
  },
  "First-Time Icon": {
    tagline:
      "Marina Bay Sands at sunset? Yes please. The classics hit different.",
  },
};

/* ─── Flat solid colors per archetype ─── */

const ARCHETYPE_COLORS: Record<string, string> = {
  "Hidden-Gem Maximalist": "#5b21b6",
  "Cafe Cartographer": "#92400e",
  "Viewpoint Collector": "#0c4a6e",
  "Hawker Loyalist": "#991b1b",
  "Museum Drifter": "#1e293b",
  "Chaos Romantic": "#9f1239",
  "First-Time Icon": "#065f46",
};

/* ─── Helpers ─── */

function capitalize(s: string): string {
  return s
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function computeStats(
  ratings: UserPlaceRating[],
  places: Record<string, Place>
) {
  const labelCounts: Record<string, number> = {};
  ratings.forEach((r) =>
    r.details.labels.forEach((l) => {
      labelCounts[l] = (labelCounts[l] || 0) + 1;
    })
  );
  const topLabel = Object.entries(labelCounts).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const neighborhoodCounts: Record<string, number> = {};
  ratings.forEach((r) => {
    const p = places[r.placeId];
    if (p?.neighborhood)
      neighborhoodCounts[p.neighborhood] =
        (neighborhoodCounts[p.neighborhood] || 0) + 1;
  });
  const topNeighborhood = Object.entries(neighborhoodCounts).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const categoryCounts: Record<string, number> = {};
  ratings.forEach((r) => {
    const p = places[r.placeId];
    if (p?.category)
      categoryCounts[p.category] =
        (categoryCounts[p.category] || 0) + 1;
  });
  const topCategory = Object.entries(categoryCounts).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const uniqueNeighborhoods = new Set(
    ratings.map((r) => places[r.placeId]?.neighborhood).filter(Boolean)
  ).size;

  const likedCount = ratings.filter(
    (r) => r.sentiment === "liked"
  ).length;

  return {
    topLabel: topLabel
      ? { name: topLabel[0], count: topLabel[1] }
      : null,
    topNeighborhood: topNeighborhood
      ? { name: topNeighborhood[0], count: topNeighborhood[1] }
      : null,
    topCategory: topCategory
      ? { name: capitalize(topCategory[0]), count: topCategory[1] }
      : null,
    uniqueNeighborhoods,
    likedCount,
    likedPct: Math.round((likedCount / ratings.length) * 100),
  };
}

/* ─── Scroll-triggered animation hook ─── */

function useScrollReveal() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  const containerRef = useCallback((node: HTMLElement | null) => {
    if (observerRef.current) observerRef.current.disconnect();
    if (!node) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observerRef.current?.unobserve(entry.target);
          }
        });
      },
      { root: node, threshold: 0.3 }
    );

    node.querySelectorAll(".wrapped-animate").forEach((el) => {
      observerRef.current?.observe(el);
    });

    const mo = new MutationObserver(() => {
      node.querySelectorAll(".wrapped-animate").forEach((el) => {
        observerRef.current?.observe(el);
      });
    });
    mo.observe(node, { childList: true, subtree: true });

    return () => mo.disconnect();
  }, []);

  return containerRef;
}

/* ─── Card wrapper — flat solid bg, no gradients ─── */

function Card({
  bg,
  children,
  className = "",
}: {
  bg: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`h-[calc(100vh-3.5rem)] snap-start snap-always flex flex-col items-center justify-center relative overflow-hidden ${className}`}
      style={{ backgroundColor: bg }}
    >
      <div className="relative z-10 w-full max-w-xl px-6">{children}</div>
    </section>
  );
}

/* ─── Stat block ─── */

function StatBlock({
  label,
  value,
  sub,
  delay,
}: {
  label: string;
  value: string;
  sub?: string;
  delay: string;
}) {
  return (
    <div
      className="wrapped-animate anim-fade-up"
      style={{ animationDelay: delay }}
    >
      <p
        className="text-[11px] uppercase tracking-[0.2em] text-white/30 mb-1.5"
        style={{ fontFamily: "var(--font-syne)" }}
      >
        {label}
      </p>
      <p
        className="text-3xl sm:text-4xl font-extrabold text-white leading-tight"
        style={{ fontFamily: "var(--font-syne)" }}
      >
        {value}
      </p>
      {sub && <p className="text-white/20 text-xs mt-1">{sub}</p>}
    </div>
  );
}

/* ─── Page ─── */

export default function WrappedPage() {
  const [state, setState] = useState<AppState | null>(null);
  const scrollRef = useScrollReveal();

  useEffect(() => {
    setState(loadState());
  }, []);

  const wrappedData = useMemo(() => {
    if (!state) return null;

    const userRatings = Object.values(state.ratings)
      .filter((r) => r.userId === state.currentUserId)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));

    if (userRatings.length === 0) return null;

    return {
      archetype: computeArchetype(userRatings, state.places),
      displayScores: computeDisplayScores(userRatings),
      top5: userRatings.slice(0, 5),
      stats: computeStats(userRatings, state.places),
      mapPins: userRatings
        .filter((r) => state.places[r.placeId])
        .map((r) => ({ rating: r, place: state.places[r.placeId] })),
      totalPlaces: userRatings.length,
      userName:
        state.users[state.currentUserId]?.displayName ?? "You",
    };
  }, [state]);

  /* Loading */
  if (!state) {
    return (
      <>
        <Nav />
        <main className="flex-1 flex items-center justify-center bg-[#0a0a0a]">
          <div className="w-5 h-5 border-2 border-white/10 border-t-white/60 rounded-full animate-spin" />
        </main>
      </>
    );
  }

  /* Empty */
  if (!wrappedData) {
    return (
      <>
        <Nav />
        <main className="flex-1 bg-[#0a0a0a] flex items-center justify-center">
          <div className="text-center px-6">
            <h1
              className="text-2xl font-bold text-white mb-3"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              No places yet
            </h1>
            <p className="text-white/30 text-sm max-w-xs mx-auto">
              Add some places to generate your Wrapped.
            </p>
          </div>
        </main>
      </>
    );
  }

  const {
    archetype,
    top5,
    stats,
    mapPins,
    totalPlaces,
    userName,
    displayScores,
  } = wrappedData;

  const meta = ARCHETYPE_META[archetype] ?? {
    tagline: "Your city taste, mapped.",
  };
  const archetypeColor = ARCHETYPE_COLORS[archetype] ?? "#5b21b6";
  const topPlace = top5[0] ? state.places[top5[0].placeId] : null;

  return (
    <>
      <Nav />
      <main
        ref={scrollRef}
        className="h-[calc(100vh-3.5rem)] overflow-y-auto snap-y snap-mandatory"
      >
        {/* ── Card 1: Intro ── */}
        <Card bg="#0a0a0a">
          <div className="text-center">
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/25 mb-16"
              style={{ animationDelay: "0.1s", fontFamily: "var(--font-syne)" }}
            >
              Singapore Wrapped
            </p>
            <p
              className="wrapped-animate anim-fade-up text-white/40 text-base mb-4"
              style={{ animationDelay: "0.3s" }}
            >
              {userName}, you explored
            </p>
            <p
              className="wrapped-animate anim-number text-8xl sm:text-[11rem] font-extrabold text-white leading-none mb-4 tabular-nums"
              style={{ animationDelay: "0.5s", fontFamily: "var(--font-syne)" }}
            >
              {totalPlaces}
            </p>
            <p
              className="wrapped-animate anim-fade-up text-white/30 text-lg font-medium mb-14"
              style={{ animationDelay: "0.8s" }}
            >
              places in Singapore
            </p>
            <p
              className="wrapped-animate anim-fade-up text-white/15 text-xs tracking-widest uppercase"
              style={{ animationDelay: "1s" }}
            >
              {stats.uniqueNeighborhoods} neighborhoods
            </p>
            {/* Scroll hint */}
            <div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 wrapped-animate anim-fade-up"
              style={{ animationDelay: "1.4s" }}
            >
              <div className="w-5 h-8 rounded-full border border-white/10 flex items-start justify-center p-1">
                <div className="w-1 h-2 rounded-full bg-white/25 animate-bounce" />
              </div>
            </div>
          </div>
        </Card>

        {/* ── Card 2: Archetype Reveal ── */}
        <Card bg={archetypeColor}>
          <div className="text-center">
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/40 mb-6"
              style={{ animationDelay: "0.1s", fontFamily: "var(--font-syne)" }}
            >
              You&apos;re in your
            </p>
            <h1
              className="wrapped-animate anim-scale-in text-4xl sm:text-6xl md:text-7xl font-extrabold text-white leading-[1.05] mb-3"
              style={{ animationDelay: "0.3s", fontFamily: "var(--font-syne)" }}
            >
              {archetype}
            </h1>
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/40 mb-12"
              style={{ animationDelay: "0.5s", fontFamily: "var(--font-syne)" }}
            >
              era
            </p>
            <p
              className="wrapped-animate anim-fade-up text-white/50 text-sm sm:text-base max-w-sm mx-auto leading-relaxed"
              style={{ animationDelay: "0.7s" }}
            >
              {meta.tagline}
            </p>
          </div>
        </Card>

        {/* ── Card 3: #1 Place ── */}
        <Card bg="#9f1239">
          <div className="text-center">
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/35 mb-10"
              style={{ animationDelay: "0.1s", fontFamily: "var(--font-syne)" }}
            >
              Your #1 spot in Singapore
            </p>
            {/* Giant background 1 */}
            <p
              className="wrapped-animate anim-scale-in absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[16rem] sm:text-[22rem] font-extrabold text-white/[0.06] leading-none pointer-events-none select-none"
              style={{ animationDelay: "0.15s", fontFamily: "var(--font-syne)" }}
            >
              1
            </p>
            <h2
              className="wrapped-animate anim-number text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-4 relative"
              style={{ animationDelay: "0.35s", fontFamily: "var(--font-syne)" }}
            >
              {topPlace?.name ?? "Unknown"}
            </h2>
            <p
              className="wrapped-animate anim-fade-up text-white/40 text-sm relative"
              style={{ animationDelay: "0.65s" }}
            >
              {[topPlace?.neighborhood, topPlace?.category]
                .filter(Boolean)
                .join(" \u00B7 ")}
            </p>
            {top5[0] && (
              <div
                className="wrapped-animate anim-fade-up mt-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/15 relative"
                style={{ animationDelay: "0.85s" }}
              >
                <span className="text-white/40 text-xs">Score</span>
                <span
                  className="text-white font-bold text-sm tabular-nums"
                  style={{ fontFamily: "var(--font-syne)" }}
                >
                  {displayScores.get(top5[0].id)?.toFixed(1)}
                </span>
              </div>
            )}
          </div>
        </Card>

        {/* ── Card 4: Top 5 ── */}
        <Card bg="#052e16">
          <div className="text-center">
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/30 mb-10"
              style={{ animationDelay: "0.1s", fontFamily: "var(--font-syne)" }}
            >
              Your Top 5
            </p>
            <div className="w-full max-w-md mx-auto space-y-2">
              {top5.map((rating, i) => {
                const place = state.places[rating.placeId];
                const score = displayScores.get(rating.id);
                return (
                  <div
                    key={rating.id}
                    className="wrapped-animate anim-list-in flex items-center gap-3 p-3 rounded-lg border border-white/[0.08]"
                    style={{ animationDelay: `${0.2 + i * 0.1}s` }}
                  >
                    <span
                      className="text-2xl font-extrabold text-white/15 w-8 text-right tabular-nums shrink-0"
                      style={{ fontFamily: "var(--font-syne)" }}
                    >
                      {i + 1}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: SENTIMENT_COLORS[rating.sentiment],
                      }}
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-white font-semibold text-sm truncate">
                        {place?.name ?? "Unknown"}
                      </p>
                      <p className="text-white/20 text-xs truncate">
                        {place?.neighborhood}
                      </p>
                    </div>
                    {score != null && (
                      <span
                        className="text-white/25 font-bold tabular-nums text-sm shrink-0"
                        style={{ fontFamily: "var(--font-syne)" }}
                      >
                        {score.toFixed(1)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* ── Card 5: Taste DNA ── */}
        <Card bg="#78350f">
          <div>
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/30 mb-12 text-center"
              style={{ animationDelay: "0.1s", fontFamily: "var(--font-syne)" }}
            >
              Your Taste DNA
            </p>
            <div className="space-y-10 w-full max-w-sm mx-auto">
              {stats.topLabel && (
                <StatBlock
                  label="Go-to vibe"
                  value={stats.topLabel.name}
                  sub={`used ${stats.topLabel.count} times`}
                  delay="0.2s"
                />
              )}
              {stats.topNeighborhood && (
                <StatBlock
                  label="Favorite 'hood"
                  value={stats.topNeighborhood.name}
                  sub={`${stats.topNeighborhood.count} places`}
                  delay="0.4s"
                />
              )}
              <StatBlock
                label="Places you loved"
                value={`${stats.likedPct}%`}
                sub={`${stats.likedCount} out of ${totalPlaces}`}
                delay="0.6s"
              />
            </div>
          </div>
        </Card>

        {/* ── Card 6: Heatprint ── */}
        <section
          className="h-[calc(100vh-3.5rem)] snap-start snap-always flex flex-col items-center justify-center relative overflow-hidden"
          style={{ backgroundColor: "#0a0a0a" }}
        >
          <div className="relative z-10 text-center w-full max-w-4xl px-6">
            <p
              className="wrapped-animate anim-fade-up text-[11px] font-semibold uppercase tracking-[0.4em] text-white/30 mb-8"
              style={{ animationDelay: "0.1s", fontFamily: "var(--font-syne)" }}
            >
              Your Heatprint
            </p>
            <div
              className="wrapped-animate anim-scale-in rounded-2xl overflow-hidden h-[55vh] border border-white/[0.08]"
              style={{ animationDelay: "0.3s" }}
            >
              <HeatprintMap pins={mapPins} />
            </div>
            <div
              className="wrapped-animate anim-fade-up flex items-center justify-center gap-6 mt-5 text-xs text-white/25"
              style={{ animationDelay: "0.6s" }}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: SENTIMENT_COLORS.liked }}
                />
                Liked
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: SENTIMENT_COLORS.fine }}
                />
                Fine
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: SENTIMENT_COLORS.disliked }}
                />
                Disliked
              </span>
            </div>
          </div>
        </section>

        {/* ── Card 7: Outro ── */}
        <Card bg="#0a0a0a">
          <div className="text-center">
            <p
              className="wrapped-animate anim-scale-in text-4xl sm:text-5xl font-extrabold text-white mb-4"
              style={{ animationDelay: "0.2s", fontFamily: "var(--font-syne)" }}
            >
              PlacePrint
            </p>
            <p
              className="wrapped-animate anim-fade-up text-white/20 text-sm tracking-[0.15em]"
              style={{ animationDelay: "0.5s", fontFamily: "var(--font-syne)" }}
            >
              Your city. Your taste. Mapped.
            </p>
          </div>
        </Card>
      </main>
    </>
  );
}
