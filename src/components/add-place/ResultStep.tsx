"use client";

import { SENTIMENT_COLORS } from "@/lib/types";
import type { Place, UserPlaceRating } from "@/lib/types";

type ResultStepProps = {
  rank: number;
  place: Place;
  rating: UserPlaceRating;
  onViewRankings: () => void;
  onSeeOnMap: () => void;
  onAddAnother: () => void;
};

export default function ResultStep({
  rank,
  place,
  rating,
  onViewRankings,
  onSeeOnMap,
  onAddAnother,
}: ResultStepProps) {
  const sentimentColor = SENTIMENT_COLORS[rating.sentiment];
  const displayedLabels = rating.details.labels?.slice(0, 6) || [];

  return (
    <div className="py-8 flex flex-col items-center">
      {/* Rank announcement */}
      <div className="text-center mb-6">
        <div className="text-5xl font-bold text-foreground">#{rank}</div>
        <p className="text-sm text-muted mt-2">
          This is now your #{rank} place in Singapore.
        </p>
      </div>

      {/* Place card */}
      <div className="bg-card-bg border border-border rounded-2xl p-4 w-full mb-6">
        <p className="text-base font-semibold text-foreground mb-1">
          {place.name}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: sentimentColor }}
          />
          <span>
            {[place.category, place.neighborhood]
              .filter(Boolean)
              .join(" · ") || "Custom place"}
          </span>
        </div>

        {/* Labels */}
        {displayedLabels.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {displayedLabels.map((label) => (
              <span
                key={label}
                className="px-2 py-1 text-[11px] rounded-full bg-[#f5f5f5] text-[#525252]"
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-2 w-full">
        <button
          onClick={onViewRankings}
          className="w-full py-3 rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity"
        >
          View rankings
        </button>
        <button
          onClick={onSeeOnMap}
          className="w-full py-3 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-black/5 transition-colors"
        >
          See on map
        </button>
        <button
          onClick={onAddAnother}
          className="w-full py-3 rounded-xl text-sm font-medium text-muted hover:text-foreground transition-colors"
        >
          Add another
        </button>
      </div>
    </div>
  );
}
