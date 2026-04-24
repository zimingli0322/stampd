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
