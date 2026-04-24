"use client";

import { useState } from "react";
import type { Sentiment } from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";

type SentimentStepProps = {
  placeName: string;
  onSelect: (sentiment: Sentiment) => void;
};

type SentimentOption = {
  sentiment: Sentiment;
  emoji: string;
  label: string;
  subLabel: string;
  color: string;
};

const SENTIMENT_OPTIONS: SentimentOption[] = [
  {
    sentiment: "liked",
    emoji: "👍",
    label: "Liked it",
    subLabel: "Would go back",
    color: SENTIMENT_COLORS.liked,
  },
  {
    sentiment: "fine",
    emoji: "👌",
    label: "It was fine",
    subLabel: "No strong feelings",
    color: SENTIMENT_COLORS.fine,
  },
  {
    sentiment: "disliked",
    emoji: "👎",
    label: "Did not like it",
    subLabel: "Would skip next time",
    color: SENTIMENT_COLORS.disliked,
  },
];

export default function SentimentStep({ placeName, onSelect }: SentimentStepProps) {
  const [selected, setSelected] = useState<Sentiment | null>(null);

  const handleSelect = (sentiment: Sentiment) => {
    setSelected(sentiment);

    // Auto-advance after 400ms with selection animation
    setTimeout(() => {
      onSelect(sentiment);
    }, 400);
  };

  return (
    <div>
      {/* Heading */}
      <h2 className="text-xl font-bold text-center mb-6">
        How was it?
      </h2>

      {/* Subheading with place name */}
      <p className="text-sm text-muted text-center mb-6 truncate">
        {placeName}
      </p>

      {/* Sentiment cards */}
      <div className="flex flex-col gap-3">
        {SENTIMENT_OPTIONS.map((option) => {
          const isSelected = selected === option.sentiment;

          return (
            <button
              key={option.sentiment}
              onClick={() => handleSelect(option.sentiment)}
              className={`
                flex items-center gap-3 w-full py-5 px-5
                border-2 rounded-2xl cursor-pointer
                transition-all duration-150
                ${isSelected ? "scale-[0.98]" : "scale-100"}
              `}
              style={{
                borderColor: isSelected ? option.color : "var(--border)",
                backgroundColor: isSelected ? `${option.color}10` : "transparent",
              }}
              onMouseEnter={(e) => {
                if (!selected) {
                  e.currentTarget.style.borderColor = option.color;
                }
              }}
              onMouseLeave={(e) => {
                if (!selected) {
                  e.currentTarget.style.borderColor = "var(--border)";
                }
              }}
            >
              {/* Emoji icon */}
              <span className="text-2xl" aria-hidden="true">
                {option.emoji}
              </span>

              {/* Text stack */}
              <div className="flex-1 text-left">
                <div className="text-base font-semibold text-foreground">
                  {option.label}
                </div>
                <div className="text-xs text-muted mt-0.5">
                  {option.subLabel}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
