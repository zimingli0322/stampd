"use client";

import { useEffect, useState } from "react";
import type { SearchPlaceResult, Sentiment, VisitDetails } from "@/lib/types";
import SearchStep from "./SearchStep";
import SentimentStep from "./SentimentStep";
import DetailsStep from "./DetailsStep";

type AddPlaceModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function AddPlaceModal({ open, onClose }: AddPlaceModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlace, setSelectedPlace] = useState<SearchPlaceResult | null>(null);
  const [selectedSentiment, setSelectedSentiment] = useState<Sentiment | null>(null);
  const [details, setDetails] = useState<Partial<VisitDetails>>({});
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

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
                setCurrentStep(3);
              }}
              onSkip={() => {
                setDetails({});
                setCurrentStep(3);
              }}
            />
          )}
          {currentStep === 3 && (
            <div className="py-8 text-center text-muted">
              <p>Result step coming in next plan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
