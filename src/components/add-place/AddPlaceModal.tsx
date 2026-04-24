"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchPlaceResult, Sentiment, VisitDetails, Place, UserPlaceRating } from "@/lib/types";
import { INITIAL_SCORES } from "@/lib/types";
import { loadState, saveState } from "@/lib/storage";
import { updateScores, recomputeRanks } from "@/lib/ranking";
import SearchStep from "./SearchStep";
import SentimentStep from "./SentimentStep";
import DetailsStep from "./DetailsStep";
import PairwiseStep from "./PairwiseStep";
import type { ComparisonResult } from "./PairwiseStep";
import ResultStep from "./ResultStep";

// Steps: 0=Search, 1=Sentiment, 2=Details, 3=Pairwise, 4=Result
const TOTAL_STEPS = 5;

type AddPlaceModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export default function AddPlaceModal({ open, onClose, onSuccess }: AddPlaceModalProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlace, setSelectedPlace] = useState<SearchPlaceResult | null>(null);
  const [selectedSentiment, setSelectedSentiment] = useState<Sentiment | null>(null);
  const [details, setDetails] = useState<Partial<VisitDetails>>({});
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [createdPlace, setCreatedPlace] = useState<Place | null>(null);
  const [createdRating, setCreatedRating] = useState<UserPlaceRating | null>(null);
  const [calculatedRank, setCalculatedRank] = useState<number | null>(null);
  const [pairwiseCandidates, setPairwiseCandidates] = useState<{ rating: UserPlaceRating; place: Place }[]>([]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Handle close with guard logic
  const handleCloseRequest = () => {
    if (currentStep > 0) {
      setShowCloseConfirm(true);
    } else {
      handleConfirmedClose();
    }
  };

  const handleConfirmedClose = () => {
    setShowCloseConfirm(false);
    setCurrentStep(0);
    setSelectedPlace(null);
    setSelectedSentiment(null);
    setDetails({});
    setCreatedPlace(null);
    setCreatedRating(null);
    setCalculatedRank(null);
    setPairwiseCandidates([]);
    onClose();
  };

  const handleStayOpen = () => {
    setShowCloseConfirm(false);
  };

  // Handle escape key
  useEffect(() => {
    if (!open) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseRequest();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, currentStep]);

  // Persist place and rating, then decide: pairwise or straight to result
  const persistPlaceAndAdvance = (newDetails: Partial<VisitDetails>) => {
    if (!selectedPlace || !selectedSentiment) return;

    const placeId = crypto.randomUUID();
    const ratingId = crypto.randomUUID();

    const newPlace: Place = {
      id: placeId,
      source: selectedPlace.externalId ? "grabmaps" : "custom",
      externalId: selectedPlace.externalId,
      name: selectedPlace.name,
      formattedAddress: selectedPlace.formattedAddress,
      lat: selectedPlace.lat,
      lng: selectedPlace.lng,
      countryCode: "SGP",
      city: "Singapore",
      category: selectedPlace.category,
      businessType: selectedPlace.businessType,
      neighborhood: selectedPlace.neighborhood,
      createdAt: new Date().toISOString(),
    };

    const score = INITIAL_SCORES[selectedSentiment];
    const newRating: UserPlaceRating = {
      id: ratingId,
      userId: "",
      placeId: placeId,
      city: "Singapore",
      sentiment: selectedSentiment,
      score: score,
      details: {
        companions: newDetails.companions || [],
        labels: newDetails.labels || [],
        customLabels: [],
        note: newDetails.note,
        favoriteActivity: newDetails.favoriteActivity,
        visitDate: newDetails.visitDate || new Date().toISOString().split('T')[0],
        photos: [],
      },
      isPublic: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Load state, add entities
    const currentState = loadState();
    newRating.userId = currentState.currentUserId;
    currentState.places[placeId] = newPlace;
    currentState.ratings[ratingId] = newRating;

    // Recompute ranks with initial score
    const userRatings = Object.values(currentState.ratings)
      .filter(r => r.userId === currentState.currentUserId);
    const ranked = recomputeRanks(userRatings);
    ranked.forEach(r => { currentState.ratings[r.id] = r; });

    const rank = currentState.ratings[ratingId].rank!;
    saveState(currentState);

    if (onSuccess) onSuccess();

    setCreatedPlace(newPlace);
    setCreatedRating(currentState.ratings[ratingId]);
    setCalculatedRank(rank);

    // Check if there are existing places to compare against
    const existingRatings = userRatings.filter(r => r.id !== ratingId);
    if (existingRatings.length === 0) {
      // No comparisons possible — skip to result
      setCurrentStep(4);
      return;
    }

    // Pass full sorted list (by rank asc) for adaptive binary search
    const sortedWithPlaces = existingRatings
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999))
      .map(r => ({ rating: r, place: currentState.places[r.placeId] }))
      .filter(c => c.place);

    if (sortedWithPlaces.length === 0) {
      setCurrentStep(4);
      return;
    }

    setPairwiseCandidates(sortedWithPlaces);
    setCurrentStep(3);
  };

  // Handle pairwise completion — apply Elo updates
  const handlePairwiseComplete = (compResults: ComparisonResult[]) => {
    if (!createdRating) return;

    const currentState = loadState();
    const now = new Date().toISOString();

    for (const result of compResults) {
      const comparison = {
        id: crypto.randomUUID(),
        userId: currentState.currentUserId,
        city: "Singapore" as const,
        ratingAId: createdRating.id,
        ratingBId: result.opponentRatingId,
        winnerRatingId: undefined as string | undefined,
        loserRatingId: undefined as string | undefined,
        skipped: result.winner === "skip",
        createdAt: now,
      };

      if (result.winner === "tie") {
        // "Too tough" — give new place the same score as opponent
        const opponentRating = currentState.ratings[result.opponentRatingId];
        if (opponentRating) {
          currentState.ratings[createdRating.id] = {
            ...currentState.ratings[createdRating.id],
            score: opponentRating.score,
            updatedAt: now,
          };
        }
      } else if (result.winner !== "skip") {
        const winnerId = result.winner === "new" ? createdRating.id : result.opponentRatingId;
        const loserId = result.winner === "new" ? result.opponentRatingId : createdRating.id;
        comparison.winnerRatingId = winnerId;
        comparison.loserRatingId = loserId;

        const winnerRating = currentState.ratings[winnerId];
        const loserRating = currentState.ratings[loserId];

        if (winnerRating && loserRating) {
          const { winnerScore, loserScore } = updateScores(winnerRating, loserRating);
          currentState.ratings[winnerId] = { ...winnerRating, score: winnerScore, updatedAt: now };
          currentState.ratings[loserId] = { ...loserRating, score: loserScore, updatedAt: now };
        }
      }

      currentState.comparisons[comparison.id] = comparison;
    }

    // Recompute all ranks
    const userRatings = Object.values(currentState.ratings)
      .filter(r => r.userId === currentState.currentUserId);
    const ranked = recomputeRanks(userRatings);
    ranked.forEach(r => { currentState.ratings[r.id] = r; });

    const finalRank = currentState.ratings[createdRating.id]?.rank ?? 1;
    saveState(currentState);

    if (onSuccess) onSuccess();

    setCreatedRating(currentState.ratings[createdRating.id]);
    setCalculatedRank(finalRank);
    setCurrentStep(4);
  };

  if (!open) return null;

  // Map step dots: show 5 steps but visually collapse to 4 dots
  // (pairwise and result share visual progress since pairwise is optional)
  const dotSteps = [0, 1, 2, 3, 4];

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleCloseRequest();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        className="bg-card-bg rounded-2xl max-w-[480px] w-full max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Close button */}
        <button
          onClick={handleCloseRequest}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-muted hover:text-foreground transition-colors z-10"
          aria-label="Close modal"
        >
          ✕
        </button>

        {/* Step progress dots */}
        <div className="flex items-center justify-center gap-2 pt-6 pb-4">
          {dotSteps.map((step) => (
            <div
              key={step}
              className={`w-2 h-2 rounded-full transition-all ${
                step === currentStep
                  ? "bg-foreground ring-2 ring-foreground/20"
                  : step < currentStep
                  ? "bg-foreground"
                  : "bg-border"
              }`}
            />
          ))}
        </div>

        {/* Close confirmation */}
        {showCloseConfirm && (
          <div className="absolute inset-0 bg-card-bg/95 z-20 flex items-center justify-center p-6">
            <div className="text-center">
              <p className="text-sm font-medium text-foreground mb-4">
                You have unsaved changes. Leave anyway?
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={handleStayOpen}
                  className="px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Stay
                </button>
                <button
                  onClick={handleConfirmedClose}
                  className="px-4 py-2 text-sm font-medium text-muted hover:text-foreground transition-colors"
                >
                  Leave
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step content */}
        <div className="px-6 pb-6">
          {currentStep === 0 && (
            <SearchStep
              onNext={(place) => {
                setSelectedPlace(place);
                setCurrentStep(1);
              }}
            />
          )}
          {currentStep === 1 && selectedPlace && (
            <SentimentStep
              placeName={selectedPlace.name}
              onSelect={(sentiment) => {
                setSelectedSentiment(sentiment);
                setTimeout(() => setCurrentStep(2), 400);
              }}
            />
          )}
          {currentStep === 2 && (
            <DetailsStep
              initialDetails={details}
              onNext={(newDetails) => {
                setDetails(newDetails);
                persistPlaceAndAdvance(newDetails);
              }}
              onSkip={() => {
                setDetails({});
                persistPlaceAndAdvance({});
              }}
            />
          )}
          {currentStep === 3 && createdRating && createdPlace && pairwiseCandidates.length > 0 && (
            <PairwiseStep
              newRating={createdRating}
              newPlace={createdPlace}
              sortedExisting={pairwiseCandidates}
              onComplete={handlePairwiseComplete}
            />
          )}
          {currentStep === 4 && createdPlace && createdRating && calculatedRank && (
            <ResultStep
              rank={calculatedRank}
              place={createdPlace}
              rating={createdRating}
              onViewRankings={() => {
                router.push('/rankings');
                handleConfirmedClose();
              }}
              onSeeOnMap={() => {
                handleConfirmedClose();
              }}
              onAddAnother={() => {
                setCurrentStep(0);
                setSelectedPlace(null);
                setSelectedSentiment(null);
                setDetails({});
                setCreatedPlace(null);
                setCreatedRating(null);
                setCalculatedRank(null);
                setPairwiseCandidates([]);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
