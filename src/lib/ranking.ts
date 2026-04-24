import type { Sentiment, UserPlaceRating } from "./types";

const K = 32;

// Display score bands by sentiment
const SCORE_BANDS: Record<Sentiment, [number, number]> = {
  liked: [6.8, 10.0],
  fine: [3.4, 6.7],
  disliked: [0.0, 3.3],
};

/**
 * Convert Elo scores to a 0-10 display score.
 * Within each sentiment band, Elo scores are linearly mapped to the band range.
 * Same Elo = same display score. Multiple places can share a score.
 */
export function computeDisplayScores(
  ratings: UserPlaceRating[]
): Map<string, number> {
  const result = new Map<string, number>();
  const bySentiment: Record<Sentiment, UserPlaceRating[]> = {
    liked: [],
    fine: [],
    disliked: [],
  };

  for (const r of ratings) {
    bySentiment[r.sentiment].push(r);
  }

  for (const sentiment of ["liked", "fine", "disliked"] as Sentiment[]) {
    const group = bySentiment[sentiment];
    const [lo, hi] = SCORE_BANDS[sentiment];

    if (group.length === 0) continue;

    if (group.length === 1) {
      // Single place gets midpoint of band
      result.set(group[0].id, Math.round(((lo + hi) / 2) * 10) / 10);
      continue;
    }

    const elos = group.map((r) => r.score);
    const minElo = Math.min(...elos);
    const maxElo = Math.max(...elos);
    const eloRange = maxElo - minElo;

    for (const r of group) {
      let displayScore: number;
      if (eloRange === 0) {
        // All same score → midpoint
        displayScore = (lo + hi) / 2;
      } else {
        // Linear interpolation: lowest Elo → lo, highest Elo → hi
        const t = (r.score - minElo) / eloRange;
        displayScore = lo + t * (hi - lo);
      }
      result.set(r.id, Math.round(displayScore * 10) / 10);
    }
  }

  return result;
}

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
