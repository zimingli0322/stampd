"use client";

import { useEffect, useState, useMemo } from "react";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeDisplayScores } from "@/lib/ranking";
import type { AppState, Sentiment, UserPlaceRating, Place } from "@/lib/types";

const FILTERS: { label: string; value: Sentiment | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Liked", value: "liked" },
  { label: "Fine", value: "fine" },
  { label: "Disliked", value: "disliked" },
];

function SentimentDot({ sentiment }: { sentiment: string }) {
  const color =
    sentiment === "liked"
      ? "bg-liked"
      : sentiment === "fine"
        ? "bg-fine"
        : "bg-disliked";
  return <span className={`inline-block w-2.5 h-2.5 rounded-full ${color}`} />;
}

export default function RankingsPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [filter, setFilter] = useState<Sentiment | "all">("all");

  useEffect(() => {
    setState(loadState());
  }, []);

  const userRatings = useMemo(() => {
    if (!state) return [];
    return Object.values(state.ratings)
      .filter((r) => r.userId === state.currentUserId)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state]);

  const displayScores = useMemo(
    () => computeDisplayScores(userRatings),
    [userRatings]
  );

  const handlePlaceAdded = () => {
    setState(loadState());
  };

  if (!state) {
    return (
      <>
        <Nav onPlaceAdded={handlePlaceAdded} />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted">Loading...</p>
        </main>
      </>
    );
  }

  const filtered =
    filter === "all"
      ? userRatings
      : userRatings.filter((r) => r.sentiment === filter);

  return (
    <>
      <Nav onPlaceAdded={handlePlaceAdded} />
      <main className="flex-1 bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-1">Your Rankings</h1>
          <p className="text-sm text-muted mb-6">
            {userRatings.length} places in Singapore
          </p>

          <div className="flex gap-2 mb-6">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  filter === f.value
                    ? "bg-foreground text-background"
                    : "bg-black/5 text-muted hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filtered.map((rating: UserPlaceRating) => {
              const place: Place | undefined =
                state.places[rating.placeId];
              return (
                <div
                  key={rating.id}
                  className="flex items-center gap-4 bg-card-bg border border-border rounded-xl px-4 py-3"
                >
                  <span className="text-lg font-bold text-muted w-8 text-right">
                    {rating.rank}
                  </span>
                  <SentimentDot sentiment={rating.sentiment} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">
                      {place?.name ?? "Unknown"}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {[place?.neighborhood, place?.category]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-foreground w-10 text-right">
                    {displayScores.get(rating.id)?.toFixed(1) ?? "—"}
                  </span>
                  <div className="flex flex-wrap gap-1 max-w-[200px]">
                    {rating.details.labels.slice(0, 3).map((label) => (
                      <span
                        key={label}
                        className="text-[10px] px-1.5 py-0.5 bg-black/5 rounded-full text-muted"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
