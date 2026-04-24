"use client";

import { useState, useEffect } from "react";
import type { SearchPlaceResult } from "@/lib/types";

type SearchStepProps = {
  onNext: (place: SearchPlaceResult) => void;
};

export default function SearchStep({ onNext }: SearchStepProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchPlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedResult, setSelectedResult] = useState<SearchPlaceResult | null>(null);

  // Debounced search effect with abort support
  useEffect(() => {
    // Reset if query is empty or too short
    if (query.length < 2) {
      setResults([]);
      setSelectedResult(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const controller = new AbortController();

    // Reduced debounce for snappier feel
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/grab/search?keyword=${encodeURIComponent(query)}&country=SGP&location=1.3521,103.8198&limit=8`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const data = await response.json();
        setResults(data.results || []);
        setLoading(false);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError("Search is taking a moment. Try again.");
        setLoading(false);
        setResults([]);
      }
    }, 3000);

    // Cleanup: cancel timer and abort in-flight request
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleResultClick = (result: SearchPlaceResult) => {
    setSelectedResult(result);
  };

  const handleAddCustomPlace = () => {
    const customPlace: SearchPlaceResult = {
      name: query,
      lat: 1.3521,
      lng: 103.8198,
    };
    onNext(customPlace);
  };

  const handleRetry = () => {
    setError(null);
    setQuery(query + " "); // Force re-trigger by changing query slightly
    setTimeout(() => setQuery(query), 10); // Then reset to original
  };

  const handleNext = () => {
    if (selectedResult) {
      onNext(selectedResult);
    }
  };

  return (
    <div>
      <h2 id="modal-heading" className="text-xl font-bold mb-6">
        Where did you go?
      </h2>

      {/* Search input */}
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search Singapore places..."
        autoFocus
        className="w-full h-11 border border-border rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-foreground/20 transition-shadow"
        aria-label="Search Singapore places"
        role="combobox"
        aria-expanded={results.length > 0}
      />

      {/* Empty state hint */}
      {query.length < 2 && !loading && (
        <p className="text-xs text-muted mt-2">
          Try a place name, neighborhood, or landmark
        </p>
      )}

      {/* Loading state */}
      {loading && (
        <div className="mt-2 space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-12 bg-border/50 rounded-lg animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="mt-4 text-center">
          <p className="text-sm text-muted mb-2">{error}</p>
          <button
            onClick={handleRetry}
            className="text-sm font-medium text-foreground underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            Retry
          </button>
        </div>
      )}

      {/* Results list */}
      {!loading && !error && results.length > 0 && (
        <div className="mt-2 space-y-2 max-h-[336px] overflow-y-auto" role="listbox">
          {results.map((result, index) => {
            const isSelected = selectedResult?.name === result.name;
            const secondaryInfo = [result.category, result.neighborhood]
              .filter(Boolean)
              .join(" · ");

            return (
              <button
                key={index}
                onClick={() => handleResultClick(result)}
                role="option"
                aria-selected={isSelected}
                className={`w-full h-14 px-4 py-3 rounded-xl hover:bg-black/5 cursor-pointer text-left transition-colors duration-100 ${
                  isSelected ? "border-2 border-foreground bg-black/5" : "border-2 border-transparent"
                }`}
              >
                <div className="text-sm font-medium text-foreground truncate">
                  {result.name}
                </div>
                {secondaryInfo && (
                  <div className="text-xs text-muted truncate">
                    {secondaryInfo}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* No results state */}
      {!loading && !error && query.length >= 2 && results.length === 0 && (
        <p className="text-xs text-muted mt-3 text-center">No exact match found.</p>
      )}

      {/* Always show custom place option when query has text */}
      {query.length >= 2 && (
        <button
          onClick={handleAddCustomPlace}
          className="w-full mt-3 flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-border hover:border-foreground/30 hover:bg-black/[0.02] transition-colors text-left"
        >
          <span className="w-6 h-6 rounded-full bg-black/5 flex items-center justify-center text-xs text-muted">+</span>
          <div>
            <p className="text-sm font-medium text-foreground">Add &ldquo;{query}&rdquo; as custom place</p>
            <p className="text-[11px] text-muted">Skip search, add it manually</p>
          </div>
        </button>
      )}

      {/* Next button */}
      <button
        onClick={handleNext}
        disabled={!selectedResult}
        className={`w-full mt-4 bg-foreground text-background rounded-xl py-3 text-sm font-semibold transition-opacity ${
          !selectedResult ? "opacity-40 cursor-not-allowed" : "hover:opacity-90"
        }`}
      >
        Next
      </button>
    </div>
  );
}
