"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Nav from "@/components/Nav";
import { loadState, deletePlace, reorderRatings } from "@/lib/storage";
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
  const [editing, setEditing] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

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

  const filtered =
    state && filter !== "all"
      ? userRatings.filter((r) => r.sentiment === filter)
      : userRatings;

  const handleDragStart = useCallback((idx: number) => {
    setDragIdx(idx);
  }, []);

  const handleDragOver = useCallback(
    (e: React.DragEvent, idx: number) => {
      e.preventDefault();
      if (dragIdx !== null && idx !== dragIdx) {
        setOverIdx(idx);
      }
    },
    [dragIdx]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (dragIdx === null || overIdx === null || !state) return;

      // Reorder the full (unfiltered) list
      const ids = userRatings.map((r) => r.id);
      const filteredItem = filtered[dragIdx];
      const targetItem = filtered[overIdx];
      const fromFull = ids.indexOf(filteredItem.id);
      const toFull = ids.indexOf(targetItem.id);

      if (fromFull === -1 || toFull === -1) return;

      ids.splice(fromFull, 1);
      ids.splice(toFull, 0, filteredItem.id);

      setState(reorderRatings(state, ids));
      setDragIdx(null);
      setOverIdx(null);
    },
    [dragIdx, overIdx, state, userRatings, filtered]
  );

  const handleDragEnd = useCallback(() => {
    setDragIdx(null);
    setOverIdx(null);
  }, []);

  const handleDelete = useCallback(
    (ratingId: string) => {
      if (!state) return;
      setState(deletePlace(state, ratingId));
      setConfirmDelete(null);
    },
    [state]
  );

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

  return (
    <>
      <Nav onPlaceAdded={handlePlaceAdded} />
      <main className="flex-1 bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-1">
            <h1 className="text-2xl font-bold">Your Rankings</h1>
            <button
              onClick={() => {
                setEditing(!editing);
                setConfirmDelete(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                editing
                  ? "bg-foreground text-background"
                  : "bg-black/5 text-muted hover:text-foreground"
              }`}
            >
              {editing ? "Done" : "Edit"}
            </button>
          </div>
          <p className="text-sm text-muted mb-6">
            {userRatings.length} places in Singapore
            {editing && " · Drag to reorder, tap X to remove"}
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

          <div className="space-y-2" ref={listRef}>
            {filtered.map((rating: UserPlaceRating, idx: number) => {
              const place: Place | undefined =
                state.places[rating.placeId];
              const isOver = overIdx === idx && dragIdx !== null && dragIdx !== idx;
              const isDragging = dragIdx === idx;

              return (
                <div
                  key={rating.id}
                  draggable={editing}
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDrop={handleDrop}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center gap-4 bg-card-bg border rounded-xl px-4 py-3 transition-all ${
                    isDragging
                      ? "opacity-40 border-border"
                      : isOver
                        ? "border-foreground/40 shadow-sm"
                        : "border-border"
                  } ${editing ? "cursor-grab active:cursor-grabbing" : ""}`}
                >
                  {editing && (
                    <span className="text-muted select-none text-base leading-none">
                      ⠿
                    </span>
                  )}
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
                  {!editing && (
                    <>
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
                    </>
                  )}
                  {editing && (
                    <>
                      {confirmDelete === rating.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleDelete(rating.id)}
                            className="text-xs px-2 py-1 rounded-md bg-disliked text-white font-medium"
                          >
                            Remove
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            className="text-xs px-2 py-1 rounded-md bg-black/5 text-muted font-medium"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(rating.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/5 text-muted hover:bg-disliked/15 hover:text-disliked transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M3 3l8 8M11 3l-8 8" />
                          </svg>
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
