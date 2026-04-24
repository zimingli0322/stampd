import type { UserPlaceRating } from "./types";

function jaccard(setA: string[], setB: string[]): number {
  const a = new Set(setA);
  const b = new Set(setB);
  const intersection = [...a].filter((x) => b.has(x)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : intersection / union;
}

export function computeTasteMatch(
  userRatings: UserPlaceRating[],
  friendRatings: UserPlaceRating[]
): number {
  const userPlaceIds = userRatings.map((r) => r.placeId);
  const friendPlaceIds = friendRatings.map((r) => r.placeId);

  // Shared place affinity (boosted for same sentiment)
  const sharedIds = userPlaceIds.filter((id) => friendPlaceIds.includes(id));
  let sharedAffinity = jaccard(userPlaceIds, friendPlaceIds);
  if (sharedIds.length > 0) {
    const sentimentMatches = sharedIds.filter((id) => {
      const ur = userRatings.find((r) => r.placeId === id);
      const fr = friendRatings.find((r) => r.placeId === id);
      return ur && fr && ur.sentiment === fr.sentiment;
    });
    sharedAffinity += (sentimentMatches.length / sharedIds.length) * 0.3;
  }

  // Label affinity
  const userLabels = userRatings.flatMap((r) => r.details.labels);
  const friendLabels = friendRatings.flatMap((r) => r.details.labels);
  const labelAffinity = jaccard(userLabels, friendLabels);

  // Category affinity (from top 5 places)
  const topUserCategories = userRatings
    .slice(0, 5)
    .map((r) => r.placeId);
  const topFriendCategories = friendRatings
    .slice(0, 5)
    .map((r) => r.placeId);
  const categoryAffinity = jaccard(topUserCategories, topFriendCategories);

  // Rank affinity for shared places
  let rankAffinity = 0;
  if (sharedIds.length > 0) {
    const rankDiffs = sharedIds.map((id) => {
      const ur = userRatings.find((r) => r.placeId === id);
      const fr = friendRatings.find((r) => r.placeId === id);
      if (!ur?.rank || !fr?.rank) return 0.5;
      const diff = Math.abs(ur.rank - fr.rank);
      return Math.max(0, 1 - diff / 10);
    });
    rankAffinity =
      rankDiffs.reduce((sum, d) => sum + d, 0) / rankDiffs.length;
  }

  const score =
    0.35 * Math.min(sharedAffinity, 1) +
    0.25 * labelAffinity +
    0.2 * categoryAffinity +
    0.2 * rankAffinity;

  return Math.round(score * 100);
}
