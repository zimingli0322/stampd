"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchPlaceResult, Sentiment, VisitDetails, Place, UserPlaceRating } from "@/lib/types";
import { INITIAL_SCORES } from "@/lib/types";
import { loadState, saveState } from "@/lib/storage";
import SearchStep from "./SearchStep";
import SentimentStep from "./SentimentStep";
import DetailsStep from "./DetailsStep";
import ResultStep from "./ResultStep";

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

  // Persist place and rating to LocalStorage
  const persistPlaceAndAdvance = (newDetails: Partial<VisitDetails>) => {
    if (!selectedPlace || !selectedSentiment) return;

    // Generate UUIDs
    const placeId = crypto.randomUUID();
    const ratingId = crypto.randomUUID();

    // Create Place object from selectedPlace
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

    // Create UserPlaceRating
    const score = INITIAL_SCORES[selectedSentiment];
    const newRating: UserPlaceRating = {
      id: ratingId,
      userId: "",  // Will be set from state below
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

    // Load current state, add new entities, recalculate ranks
    const currentState = loadState();
    newRating.userId = currentState.currentUserId;
    currentState.places[placeId] = newPlace;
    currentState.ratings[ratingId] = newRating;

    // Recalculate ranks: sort all user's ratings by score descending, assign rank
    const userRatings = Object.values(currentState.ratings)
      .filter(r => r.userId === currentState.currentUserId)
      .sort((a, b) => b.score - a.score);

    userRatings.forEach((r, index) => {
      r.rank = index + 1;
    });

    const rank = newRating.rank!;

    // Save state
    saveState(currentState);

    // Call success callback if provided (allows page.tsx to refresh)
    if (onSuccess) {
      onSuccess();
    }

    // Save to component state for ResultStep
    setCreatedPlace(newPlace);
    setCreatedRating(newRating);
    setCalculatedRank(rank);

    // Advance to step 3
    setCurrentStep(3);
  };

  if (!open) return null;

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
          {[0, 1, 2, 3].map((step) => (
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
                // Auto-advance is handled inside SentimentStep via setTimeout
                // This callback just saves state; step advance happens after delay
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
          {currentStep === 3 && createdPlace && createdRating && calculatedRank && (
            <ResultStep
              rank={calculatedRank}
              place={createdPlace}
              rating={createdRating}
              onViewRankings={() => {
                router.push('/rankings');
                onClose();
              }}
              onSeeOnMap={() => {
                onClose();
                // Map will re-render with new pin via state refresh in page.tsx
              }}
              onAddAnother={() => {
                // Reset modal to step 0
                setCurrentStep(0);
                setSelectedPlace(null);
                setSelectedSentiment(null);
                setDetails({});
                setCreatedPlace(null);
                setCreatedRating(null);
                setCalculatedRank(null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
