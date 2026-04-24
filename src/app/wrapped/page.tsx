"use client";

import { useEffect, useState, useMemo } from "react";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeArchetype } from "@/lib/archetypes";
import { computeDisplayScores } from "@/lib/ranking";
import type { AppState, UserPlaceRating, Place } from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";
import HeatprintMap from "@/components/wrapped/HeatprintMap";

/* ─── Archetype copy & gradients ─── */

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

const ARCHETYPE_GRADIENTS: Record<string, string> = {
  "Hidden-Gem Maximalist": "linear-gradient(150deg, #5b21b6, #ec4899)",
  "Cafe Cartographer": "linear-gradient(150deg, #b45309, #fbbf24)",
  "Viewpoint Collector": "linear-gradient(150deg, #0369a1, #38bdf8)",
  "Hawker Loyalist": "linear-gradient(150deg, #b91c1c, #fb923c)",
  "Museum Drifter": "linear-gradient(150deg, #334155, #94a3b8)",
  "Chaos Romantic": "linear-gradient(150deg, #be123c, #f472b6)",
  "First-Time Icon": "linear-gradient(150deg, #047857, #34d399)",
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

/* ─── Card shell with decorative shapes ─── */

function Card({
  gradient,
  children,
  deco = "circles",
  className = "",
}: {
  gradient: string;
  children: React.ReactNode;
  deco?: "circles" | "arcs" | "rings" | "dots" | "none";
  className?: string;
}) {
  return (
    <section
      className={`h-[calc(100vh-3.5rem)] snap-start snap-always flex flex-col items-center justify-center relative overflow-hidden px-6 ${className}`}
      style={{ background: gradient }}
    >
      {/* Decorative shapes — inspired by Spotify Wrapped backgrounds */}
      {deco === "circles" && (
        <>
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/[0.06]" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-black/[0.08]" />
          <div className="absolute top-1/3 -left-10 w-40 h-40 rounded-full bg-white/[0.04]" />
        </>
      )}
      {deco === "arcs" && (
        <>
          <div className="absolute -top-40 -right-40 w-[28rem] h-[28rem] rounded-full border-[40px] border-white/[0.06]" />
          <div className="absolute -bottom-28 -left-28 w-72 h-72 rounded-full border-[24px] border-white/[0.04]" />
        </>
      )}
      {deco === "rings" && (
        <>
          <div className="absolute top-16 right-8 w-56 h-56 rounded-full border-[20px] border-white/[0.06]" />
          <div className="absolute -bottom-20 left-8 w-72 h-72 rounded-full border-[28px] border-white/[0.05]" />
        </>
      )}
      {deco === "dots" && (
        <>
          <div className="absolute top-12 right-12 w-5 h-5 rounded-full bg-white/10" />
          <div className="absolute top-28 right-28 w-3 h-3 rounded-full bg-white/[0.07]" />
          <div className="absolute bottom-20 left-12 w-7 h-7 rounded-full bg-white/10" />
          <div className="absolute bottom-36 left-28 w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
          <div className="absolute top-1/2 left-8 w-4 h-4 rounded-full bg-white/[0.06]" />
          <div className="absolute top-1/3 right-1/4 w-3 h-3 rounded-full bg-white/[0.05]" />
        </>
      )}

      <div
        className={`relative z-10 text-center max-w-xl w-full ${className}`}
      >
        {children}
      </div>
    </section>
  );
}

/* ─── Page ─── */

export default function WrappedPage() {
  const [state, setState] = useState<AppState | null>(null);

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

  /* Loading / empty states */
  if (!state) {
    return (
      <>
        <Nav />
        <main className="flex-1 flex items-center justify-center bg-[#0f0a1e]">
          <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </main>
      </>
    );
  }

  if (!wrappedData) {
    return (
      <>
        <Nav />
        <main className="flex-1 bg-[#0f0a1e] flex items-center justify-center">
          <div className="text-center px-6">
            <p className="text-5xl mb-6">🗺️</p>
            <h1 className="text-2xl font-bold text-white mb-3">
              No places yet
            </h1>
            <p className="text-white/40 text-sm max-w-xs mx-auto">
              Add some places to Singapore to generate your Wrapped.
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
  const archetypeGradient =
    ARCHETYPE_GRADIENTS[archetype] ??
    "linear-gradient(150deg, #5b21b6, #ec4899)";

  const topPlace = top5[0] ? state.places[top5[0].placeId] : null;

  return (
    <>
      <Nav />
      <main className="h-[calc(100vh-3.5rem)] overflow-y-auto snap-y snap-mandatory">
        {/* ── Card 1: Intro ── */}
        <Card
          gradient="linear-gradient(150deg, #1e1b4b, #6d28d9)"
          deco="circles"
        >
          <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-10">
            Singapore Wrapped
          </p>
          <p className="text-white/50 text-base md:text-lg mb-3">
            {userName}, you explored
          </p>
          <p className="text-7xl md:text-9xl font-black text-white tabular-nums leading-none mb-3">
            {totalPlaces}
          </p>
          <p className="text-white/50 text-xl md:text-2xl font-medium mb-10">
            places in Singapore
          </p>
          <p className="text-white/25 text-sm">
            across {stats.uniqueNeighborhoods} neighborhoods
          </p>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <svg
              className="w-5 h-5 text-white/30"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </Card>

        {/* ── Card 2: Archetype Reveal ── */}
        <Card gradient={archetypeGradient} deco="arcs">
          <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-4">
            You&apos;re in your
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-white leading-[1.05] mb-4">
            {archetype}
          </h1>
          <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-10">
            era
          </p>
          <p className="text-white/60 text-sm md:text-base max-w-sm mx-auto leading-relaxed">
            {meta.tagline}
          </p>
        </Card>

        {/* ── Card 3: #1 Place ── */}
        <Card
          gradient="linear-gradient(150deg, #9f1239, #fb7185)"
          deco="rings"
        >
          <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-8">
            Your #1 spot in Singapore
          </p>
          {/* Giant background number */}
          <p className="text-[12rem] md:text-[16rem] font-black text-white/[0.06] leading-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none">
            1
          </p>
          <h2 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 relative">
            {topPlace?.name ?? "Unknown"}
          </h2>
          <p className="text-white/50 text-sm md:text-base relative">
            {[topPlace?.neighborhood, topPlace?.category]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {top5[0] && (
            <p className="text-white/30 text-sm mt-6 relative">
              Score: {displayScores.get(top5[0].id)?.toFixed(1)}
            </p>
          )}
        </Card>

        {/* ── Card 4: Top 5 ── */}
        <Card
          gradient="linear-gradient(150deg, #064e3b, #10b981)"
          deco="dots"
        >
          <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-8">
            Your Top 5
          </p>
          <div className="w-full max-w-md mx-auto space-y-4">
            {top5.map((rating, i) => {
              const place = state.places[rating.placeId];
              const score = displayScores.get(rating.id);
              return (
                <div
                  key={rating.id}
                  className="flex items-center gap-3 md:gap-4"
                >
                  <span className="text-3xl md:text-4xl font-black text-white/20 w-10 md:w-12 text-right tabular-nums shrink-0">
                    {i + 1}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        SENTIMENT_COLORS[rating.sentiment],
                    }}
                  />
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-white font-bold text-base md:text-lg truncate">
                      {place?.name ?? "Unknown"}
                    </p>
                    <p className="text-white/35 text-xs md:text-sm truncate">
                      {place?.neighborhood}
                    </p>
                  </div>
                  {score != null && (
                    <span className="text-white/40 font-bold tabular-nums text-sm md:text-base shrink-0">
                      {score.toFixed(1)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* ── Card 5: Taste DNA ── */}
        <Card
          gradient="linear-gradient(150deg, #78350f, #f59e0b)"
          deco="circles"
        >
          <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-10">
            Your Taste DNA
          </p>
          <div className="space-y-8 w-full max-w-sm mx-auto">
            {stats.topLabel && (
              <div>
                <p className="text-white/40 text-xs uppercase tracking-wider mb-1">
                  Go-to vibe
                </p>
                <p className="text-3xl md:text-4xl font-black text-white">
                  {stats.topLabel.name}
                </p>
                <p className="text-white/30 text-xs mt-1">
                  used {stats.topLabel.count} times
                </p>
              </div>
            )}
            {stats.topNeighborhood && (
              <div>
                <p className="text-white/40 text-xs uppercase tracking-wider mb-1">
                  Favorite &apos;hood
                </p>
                <p className="text-3xl md:text-4xl font-black text-white">
                  {stats.topNeighborhood.name}
                </p>
                <p className="text-white/30 text-xs mt-1">
                  {stats.topNeighborhood.count} places
                </p>
              </div>
            )}
            <div>
              <p className="text-white/40 text-xs uppercase tracking-wider mb-1">
                Places you loved
              </p>
              <p className="text-3xl md:text-4xl font-black text-white">
                {stats.likedPct}%
              </p>
              <p className="text-white/30 text-xs mt-1">
                {stats.likedCount} out of {totalPlaces}
              </p>
            </div>
          </div>
        </Card>

        {/* ── Card 6: Heatprint ── */}
        <section
          className="h-[calc(100vh-3.5rem)] snap-start snap-always flex flex-col items-center justify-center relative overflow-hidden"
          style={{ background: "#0a0a0a" }}
        >
          <div className="relative z-10 text-center w-full max-w-4xl px-6">
            <p className="text-white/40 text-xs font-semibold uppercase tracking-[0.3em] mb-6">
              Your Heatprint
            </p>
            <div className="rounded-2xl overflow-hidden h-[55vh] border border-white/[0.08]">
              <HeatprintMap pins={mapPins} />
            </div>
            <div className="flex items-center justify-center gap-6 mt-4 text-xs text-white/30">
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: SENTIMENT_COLORS.liked,
                  }}
                />
                Liked
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: SENTIMENT_COLORS.fine,
                  }}
                />
                Fine
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: SENTIMENT_COLORS.disliked,
                  }}
                />
                Disliked
              </span>
            </div>
          </div>
        </section>

        {/* ── Card 7: Outro ── */}
        <Card
          gradient="linear-gradient(150deg, #1e1b4b, #6d28d9)"
          deco="arcs"
        >
          <p className="text-3xl md:text-4xl font-black text-white mb-3">
            PlacePrint
          </p>
          <p className="text-white/40 text-sm tracking-wide">
            Your city. Your taste. Mapped.
          </p>
        </Card>
      </main>
    </>
  );
}
