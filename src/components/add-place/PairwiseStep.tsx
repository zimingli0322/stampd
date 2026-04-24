"use client";

import { useState, useMemo } from "react";
import { SENTIMENT_COLORS } from "@/lib/types";
import type { UserPlaceRating, Place } from "@/lib/types";

type PairwiseStepProps = {
  newRating: UserPlaceRating;
  newPlace: Place;
  /** All existing ratings sorted by rank ascending (rank 1 first) */
  sortedExisting: { rating: UserPlaceRating; place: Place }[];
  onComplete: (results: ComparisonResult[]) => void;
};

export type ComparisonResult = {
  opponentRatingId: string;
  winner: "new" | "opponent" | "skip" | "tie";
};

export default function PairwiseStep({
  newRating,
  newPlace,
  sortedExisting,
  onComplete,
}: PairwiseStepProps) {
  // Binary search range: new place belongs somewhere in [low, high]
  // low = 0 means "could be #1", high = sortedExisting.length means "could be last"
  const [low, setLow] = useState(0);
  const [high, setHigh] = useState(sortedExisting.length);
  const [results, setResults] = useState<ComparisonResult[]>([]);
  const [picking, setPicking] = useState<"new" | "opponent" | null>(null);
  const [comparisonCount, setComparisonCount] = useState(0);

  // Max comparisons needed: ceil(log2(n+1)), capped at 5
  const maxComparisons = useMemo(
    () => Math.min(5, Math.ceil(Math.log2(sortedExisting.length + 1))),
    [sortedExisting.length]
  );

  // Pick the middle of the current range to compare against
  const midIndex = Math.floor((low + high) / 2);
  const current = sortedExisting[midIndex];
  const isConverged = low >= high || midIndex < 0 || midIndex >= sortedExisting.length;

  // If converged or max comparisons reached, we're done
  if (isConverged || comparisonCount >= maxComparisons) {
    // Auto-complete on convergence
    if (results.length > 0 || isConverged) {
      // Use a ref-like pattern to avoid infinite re-renders
      // The parent will handle this via useEffect-like behavior
      setTimeout(() => onComplete(results), 0);
      return (
        <div className="py-8 flex flex-col items-center">
          <div className="text-sm text-muted">Finalizing rank...</div>
        </div>
      );
    }
  }

  if (!current) {
    setTimeout(() => onComplete(results), 0);
    return null;
  }

  const handlePick = (winner: "new" | "opponent") => {
    setPicking(winner);
    setTimeout(() => {
      const result: ComparisonResult = {
        opponentRatingId: current.rating.id,
        winner,
      };
      const newResults = [...results, result];
      setResults(newResults);
      setPicking(null);
      setComparisonCount(c => c + 1);

      if (winner === "new") {
        // New place is better → search upper half (higher ranks = lower indices)
        setHigh(midIndex);
      } else {
        // Opponent is better → search lower half (lower ranks = higher indices)
        setLow(midIndex + 1);
      }
    }, 300);
  };

  const handleSkip = () => {
    const result: ComparisonResult = {
      opponentRatingId: current.rating.id,
      winner: "skip",
    };
    const newResults = [...results, result];
    setResults(newResults);
    setComparisonCount(c => c + 1);
    // On skip, narrow both sides slightly to keep progressing
    if (high - low > 2) {
      setLow(low + 1);
      setHigh(high - 1);
    } else {
      // Range too small to narrow, just finish
      setTimeout(() => onComplete(newResults), 0);
    }
  };

  const handleTie = () => {
    // "Too tough" — rank same as this opponent, end immediately
    const result: ComparisonResult = {
      opponentRatingId: current.rating.id,
      winner: "tie",
    };
    onComplete([...results, result]);
  };

  const handleFinishEarly = () => {
    onComplete(results);
  };

  const newColor = SENTIMENT_COLORS[newRating.sentiment];
  const oppColor = SENTIMENT_COLORS[current.rating.sentiment];
  const remainingMax = maxComparisons - comparisonCount;

  return (
    <div className="py-4">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-lg font-bold text-foreground">
          Which do you prefer?
        </h2>
        <p className="text-xs text-muted mt-1">
          Comparison {comparisonCount + 1}{remainingMax <= 2 ? " · almost done" : ""}
        </p>
      </div>

      {/* VS Cards */}
      <div className="flex gap-3 mb-4">
        {/* New place */}
        <button
          onClick={() => handlePick("new")}
          className={`flex-1 border rounded-2xl p-4 text-left transition-all ${
            picking === "new"
              ? "border-foreground bg-foreground/5 scale-[0.97]"
              : picking === "opponent"
              ? "opacity-40 scale-[0.97]"
              : "border-border hover:border-foreground/30 hover:bg-black/[0.02]"
          }`}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: newColor }}
            />
            <span className="text-[10px] uppercase tracking-wider font-semibold text-muted">
              New
            </span>
          </div>
          <p className="text-sm font-semibold text-foreground leading-tight">
            {newPlace.name}
          </p>
          <p className="text-[11px] text-muted mt-1">
            {newPlace.neighborhood || newPlace.category || ""}
          </p>
        </button>

        {/* VS divider */}
        <div className="flex items-center">
          <span className="text-xs font-bold text-muted">vs</span>
        </div>

        {/* Opponent */}
        <button
          onClick={() => handlePick("opponent")}
          className={`flex-1 border rounded-2xl p-4 text-left transition-all ${
            picking === "opponent"
              ? "border-foreground bg-foreground/5 scale-[0.97]"
              : picking === "new"
              ? "opacity-40 scale-[0.97]"
              : "border-border hover:border-foreground/30 hover:bg-black/[0.02]"
          }`}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: oppColor }}
            />
            <span className="text-[10px] uppercase tracking-wider font-semibold text-muted">
              #{current.rating.rank}
            </span>
          </div>
          <p className="text-sm font-semibold text-foreground leading-tight">
            {current.place.name}
          </p>
          <p className="text-[11px] text-muted mt-1">
            {current.place.neighborhood || current.place.category || ""}
          </p>
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-border rounded-full mb-4 overflow-hidden">
        <div
          className="h-full bg-foreground rounded-full transition-all duration-300"
          style={{ width: `${((comparisonCount + 1) / maxComparisons) * 100}%` }}
        />
      </div>

      {/* Too tough — tie */}
      <button
        onClick={handleTie}
        className="w-full py-2 rounded-lg text-xs font-medium text-muted border border-border hover:border-foreground/30 hover:text-foreground transition-colors mb-3"
      >
        Too tough to pick
      </button>

      {/* Skip / Finish early */}
      <div className="flex justify-between">
        <button
          onClick={handleSkip}
          className="text-xs text-muted hover:text-foreground transition-colors px-2 py-1"
        >
          Skip this one
        </button>
        {comparisonCount > 0 && (
          <button
            onClick={handleFinishEarly}
            className="text-xs text-muted hover:text-foreground transition-colors px-2 py-1"
          >
            Done ranking
          </button>
        )}
      </div>
    </div>
  );
}
