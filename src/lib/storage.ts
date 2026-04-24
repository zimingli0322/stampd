import type { AppState } from "./types";
import { createSeedState, SEED_VERSION } from "./seed";

const STORAGE_KEY = "placeprint:v1";
const SEED_VERSION_KEY = "placeprint:seed-version";

export function loadState(): AppState {
  if (typeof window === "undefined") {
    return createSeedState();
  }

  try {
    const storedSeedVersion = localStorage.getItem(SEED_VERSION_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && storedSeedVersion === String(SEED_VERSION)) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 1) {
        return parsed;
      }
    }
  } catch {
    // Corrupted data — fall through to seed
  }

  const seed = createSeedState();
  saveState(seed);
  return seed;
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION));
  } catch {
    console.error("Failed to save state to LocalStorage");
  }
}

export function resetState(): AppState {
  const seed = createSeedState();
  saveState(seed);
  return seed;
}

export function hasExistingState(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function deletePlace(state: AppState, ratingId: string): AppState {
  const rating = state.ratings[ratingId];
  if (!rating) return state;

  const placeId = rating.placeId;
  const newRatings = { ...state.ratings };
  delete newRatings[ratingId];

  // Remove comparisons referencing this rating
  const newComparisons = { ...state.comparisons };
  for (const [id, comp] of Object.entries(newComparisons)) {
    if (
      comp.ratingAId === ratingId ||
      comp.ratingBId === ratingId
    ) {
      delete newComparisons[id];
    }
  }

  // Remove place if no other ratings reference it
  const otherRatingsForPlace = Object.values(newRatings).some(
    (r) => r.placeId === placeId
  );
  const newPlaces = { ...state.places };
  if (!otherRatingsForPlace) {
    delete newPlaces[placeId];
  }

  // Recompute ranks for the current user
  const userRatings = Object.values(newRatings)
    .filter((r) => r.userId === state.currentUserId)
    .sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt));

  for (let i = 0; i < userRatings.length; i++) {
    newRatings[userRatings[i].id] = { ...userRatings[i], rank: i + 1 };
  }

  const newState: AppState = {
    ...state,
    places: newPlaces,
    ratings: newRatings,
    comparisons: newComparisons,
  };
  saveState(newState);
  return newState;
}

export function reorderRatings(
  state: AppState,
  orderedRatingIds: string[]
): AppState {
  const newRatings = { ...state.ratings };

  // Assign scores in descending order to match the new rank order.
  // Start from the max existing score, decrement so order is preserved.
  const baseScore = 1500;
  const step = 2;

  for (let i = 0; i < orderedRatingIds.length; i++) {
    const id = orderedRatingIds[i];
    if (!newRatings[id]) continue;
    newRatings[id] = {
      ...newRatings[id],
      rank: i + 1,
      score: baseScore - i * step,
    };
  }

  const newState: AppState = { ...state, ratings: newRatings };
  saveState(newState);
  return newState;
}
