import type { UserPlaceRating } from "./types";

const K = 32;

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function updateScores(
  winner: UserPlaceRating,
  loser: UserPlaceRating
): { winnerScore: number; loserScore: number } {
  const expectedWin = expectedScore(winner.score, loser.score);
  const expectedLose = expectedScore(loser.score, winner.score);

  return {
    winnerScore: Math.round(winner.score + K * (1 - expectedWin)),
    loserScore: Math.round(loser.score + K * (0 - expectedLose)),
  };
}

export function recomputeRanks(
  ratings: UserPlaceRating[]
): UserPlaceRating[] {
  return [...ratings]
    .sort(
      (a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt)
    )
    .map((rating, index) => ({ ...rating, rank: index + 1 }));
}

export function selectComparisonCandidates(
  newRating: UserPlaceRating,
  existingRatings: UserPlaceRating[],
  maxComparisons: number = 5
): UserPlaceRating[] {
  const sorted = [...existingRatings].sort((a, b) => b.score - a.score);
  if (sorted.length <= maxComparisons) return sorted;

  // Binary-search-like: pick from spread positions
  const candidates: UserPlaceRating[] = [];
  const step = sorted.length / (maxComparisons + 1);

  for (let i = 0; i < maxComparisons; i++) {
    const idx = Math.min(
      Math.round(step * (i + 1)),
      sorted.length - 1
    );
    if (!candidates.includes(sorted[idx])) {
      candidates.push(sorted[idx]);
    }
  }

  // Fill if we didn't get enough due to rounding
  for (const r of sorted) {
    if (candidates.length >= maxComparisons) break;
    if (!candidates.includes(r)) {
      candidates.push(r);
    }
  }

  return candidates;
}
