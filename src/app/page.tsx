"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import PlaceMap from "@/components/map/PlaceMap";
import { loadState } from "@/lib/storage";
import type { AppState, UserPlaceRating, Place } from "@/lib/types";

function SentimentDot({ sentiment }: { sentiment: string }) {
  const color =
    sentiment === "liked"
      ? "bg-liked"
      : sentiment === "fine"
        ? "bg-fine"
        : "bg-disliked";
  return <span className={`inline-block w-2.5 h-2.5 rounded-full ${color}`} />;
}

export default function HomePage() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  const handlePlaceAdded = () => {
    // Refresh state from LocalStorage after a place is added
    setState(loadState());
  };

  const userRatings = useMemo(() => {
    if (!state) return [];
    return Object.values(state.ratings)
      .filter((r) => r.userId === state.currentUserId)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state]);

  const mapPins = useMemo(() => {
    if (!state) return [];
    return userRatings
      .filter((r) => state.places[r.placeId])
      .map((r) => ({ rating: r, place: state.places[r.placeId] }));
  }, [userRatings, state]);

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

  const currentUser = state.users[state.currentUserId];
  const topPlaces = userRatings.slice(0, 5);
  const likedCount = userRatings.filter((r) => r.sentiment === "liked").length;
  const totalPlaces = userRatings.length;

  return (
    <>
      <Nav onPlaceAdded={handlePlaceAdded} />
      <main className="flex-1 flex flex-col lg:flex-row">
        <PlaceMap pins={mapPins} />

        {/* Sidebar */}
        <aside className="w-full lg:w-80 border-l border-border bg-card-bg p-5 overflow-y-auto">
          <div className="mb-6">
            <h2 className="text-xl font-bold">
              {currentUser?.displayName}&apos;s Singapore
            </h2>
            <p className="text-sm text-muted mt-1">
              {totalPlaces} places ranked &middot; {likedCount} loved
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
              Top 5
            </h3>
            <div className="space-y-2.5">
              {topPlaces.map((rating: UserPlaceRating) => {
                const place: Place | undefined =
                  state.places[rating.placeId];
                return (
                  <div
                    key={rating.id}
                    className="flex items-center gap-3"
                  >
                    <span className="text-sm font-bold text-muted w-5 text-right">
                      {rating.rank}
                    </span>
                    <SentimentDot sentiment={rating.sentiment} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">
                        {place?.name ?? "Unknown"}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {place?.neighborhood ?? place?.category}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href="/wrapped"
            className="block w-full bg-foreground text-background rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-opacity text-center"
          >
            Generate Singapore Wrapped →
          </Link>
        </aside>
      </main>
    </>
  );
}
