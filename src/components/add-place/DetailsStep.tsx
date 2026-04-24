"use client";

import { useState } from "react";
import type { VisitDetails } from "@/lib/types";
import { LABEL_CATEGORIES } from "@/lib/types";

type DetailsStepProps = {
  initialDetails?: Partial<VisitDetails>;
  onNext: (details: Partial<VisitDetails>) => void;
  onSkip: () => void;
};

const COMPANION_OPTIONS = ["Solo", "Partner", "Friends", "Family", "Coworkers"];

export default function DetailsStep({
  initialDetails = {},
  onNext,
  onSkip,
}: DetailsStepProps) {
  const [labels, setLabels] = useState<string[]>(initialDetails.labels || []);
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [customByCategory, setCustomByCategory] = useState<Record<string, string[]>>({});
  const [note, setNote] = useState<string>(initialDetails.note || "");
  const [visitDate, setVisitDate] = useState<string>(
    initialDetails.visitDate || new Date().toISOString().split("T")[0]
  );
  const [companion, setCompanion] = useState<string | null>(
    initialDetails.companions?.[0] || null
  );

  const toggleLabel = (label: string) => {
    setLabels((prev) =>
      prev.includes(label)
        ? prev.filter((l) => l !== label)
        : [...prev, label]
    );
  };

  const addCustomLabel = (category: string) => {
    const value = customInputs[category]?.trim();
    if (value && !labels.includes(value)) {
      setLabels((prev) => [...prev, value]);
      setCustomByCategory((prev) => ({
        ...prev,
        [category]: [...(prev[category] || []), value],
      }));
      setCustomInputs((prev) => ({ ...prev, [category]: "" }));
    }
  };

  const removeCustomLabel = (category: string, label: string) => {
    setLabels((prev) => prev.filter((l) => l !== label));
    setCustomByCategory((prev) => ({
      ...prev,
      [category]: (prev[category] || []).filter((l) => l !== label),
    }));
  };

  const handleNext = () => {
    onNext({
      labels,
      note: note || undefined,
      visitDate,
      companions: companion ? [companion] : [],
      customLabels: [],
      photos: [],
    });
  };

  const characterCount = note.length;
  const isNearLimit = characterCount >= 260;

  return (
    <div>
      {/* Heading */}
      <h2 className="text-xl font-bold">
        Add the details that make it yours.
      </h2>

      {/* Subheading */}
      <p className="text-xs text-muted mt-1">
        All optional. Skip if you want.
      </p>

      {/* Scrollable content */}
      <div className="mt-4 space-y-6">
        {/* Labels Section */}
        <div>
          {Object.entries(LABEL_CATEGORIES).map(([category, categoryLabels], index) => (
            <div key={category} className={index === 0 ? "mt-4" : "mt-6"}>
              {/* Category heading */}
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">
                {category}
              </h3>

              {/* Chip grid */}
              <div className="flex flex-wrap gap-2">
                {categoryLabels.map((label) => {
                  const isSelected = labels.includes(label);

                  return (
                    <button
                      key={label}
                      onClick={() => toggleLabel(label)}
                      className={`
                        px-3 py-1.5 rounded-full text-xs font-medium
                        border cursor-pointer transition-colors
                        ${
                          isSelected
                            ? "bg-foreground text-background border-foreground"
                            : "border-border text-foreground hover:bg-black/5"
                        }
                      `}
                      aria-pressed={isSelected}
                    >
                      {label}
                    </button>
                  );
                })}
                {/* Custom labels added to this category */}
                {(customByCategory[category] || []).map((label) => (
                  <button
                    key={label}
                    onClick={() => removeCustomLabel(category, label)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors bg-foreground text-background border-foreground"
                    aria-pressed={true}
                  >
                    {label} &times;
                  </button>
                ))}
                {/* Write your own input */}
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={customInputs[category] || ""}
                    onChange={(e) =>
                      setCustomInputs((prev) => ({ ...prev, [category]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomLabel(category);
                      }
                    }}
                    placeholder="Write your own"
                    maxLength={30}
                    className="w-28 px-3 py-1.5 rounded-full text-xs border border-dashed border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:border-foreground/30 transition-colors"
                  />
                  {customInputs[category]?.trim() && (
                    <button
                      onClick={() => addCustomLabel(category)}
                      className="w-6 h-6 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold shrink-0 hover:opacity-80 transition-opacity"
                    >
                      +
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Note Section */}
        <div className="mt-6">
          <label htmlFor="note" className="text-xs font-semibold uppercase tracking-wider text-muted block mb-4">
            Note
          </label>
          <textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What made it memorable?"
            maxLength={280}
            className="w-full min-h-[80px] border border-border rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
          <div className={`text-xs text-right mt-1 ${isNearLimit ? "text-[#f87171]" : "text-muted"}`}>
            {characterCount}/280
          </div>
        </div>

        {/* Visit Date Section */}
        <div className="mt-6">
          <label htmlFor="visitDate" className="text-xs font-semibold uppercase tracking-wider text-muted block mb-4">
            When did you go?
          </label>
          <input
            id="visitDate"
            type="date"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className="w-full border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>

        {/* Companions Section */}
        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-4">
            Who were you with?
          </h3>
          <div className="flex flex-wrap gap-2">
            {COMPANION_OPTIONS.map((option) => {
              const isSelected = companion === option;

              return (
                <button
                  key={option}
                  onClick={() => setCompanion(isSelected ? null : option)}
                  className={`
                    px-3 py-1.5 rounded-full text-xs font-medium
                    border cursor-pointer transition-colors
                    ${
                      isSelected
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-foreground hover:bg-black/5"
                    }
                  `}
                  aria-pressed={isSelected}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex gap-2 mt-6">
        <button
          onClick={onSkip}
          className="flex-1 py-3 rounded-xl text-sm font-medium text-muted border border-border hover:bg-black/5 transition-colors"
        >
          Skip
        </button>
        <button
          onClick={handleNext}
          className="flex-1 py-3 rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity"
        >
          Next
        </button>
      </div>
    </div>
  );
}
