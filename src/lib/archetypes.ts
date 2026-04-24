import type { UserPlaceRating, Place } from "./types";

const ARCHETYPE_WEIGHTS: Record<string, string[]> = {
  "Hidden-Gem Maximalist": [
    "Hidden gem",
    "Local favorite",
    "Weirdly charming",
    "Solo wander",
  ],
  "Cafe Cartographer": ["Cozy", "Work session", "Long hang"],
  "Viewpoint Collector": [
    "Scenic",
    "Screenshot-worthy",
    "Walk",
    "Take photos",
  ],
  "Hawker Loyalist": ["Local favorite", "Eat", "Worth the queue"],
  "Museum Drifter": ["Learn", "Calm", "Solo wander"],
  "Chaos Romantic": [
    "Chaotic",
    "Late night",
    "Best after midnight",
    "Weirdly charming",
  ],
  "First-Time Icon": ["Iconic", "Tourist classic", "Screenshot-worthy"],
};

const CATEGORY_BOOSTS: Record<string, string[]> = {
  "Cafe Cartographer": ["cafe", "coffee"],
  "Hawker Loyalist": ["hawker centre", "food court", "food"],
  "Viewpoint Collector": ["park", "viewpoint", "waterfront"],
  "Museum Drifter": ["museum", "gallery", "arts"],
};

export function computeArchetype(
  ratings: UserPlaceRating[],
  places: Record<string, Place>
): string {
  const scores: Record<string, number> = {};

  for (const archetype of Object.keys(ARCHETYPE_WEIGHTS)) {
    scores[archetype] = 0;
  }

  // Score by labels
  for (const rating of ratings) {
    const allLabels = [
      ...rating.details.labels,
      ...rating.details.customLabels,
    ];

    for (const [archetype, keywords] of Object.entries(ARCHETYPE_WEIGHTS)) {
      for (const label of allLabels) {
        if (keywords.includes(label)) {
          // Weight by sentiment: liked places count more
          const weight =
            rating.sentiment === "liked"
              ? 2
              : rating.sentiment === "fine"
                ? 1
                : 0.5;
          scores[archetype] += weight;
        }
      }
    }

    // Category boosts
    const place = places[rating.placeId];
    if (place?.category) {
      for (const [archetype, categories] of Object.entries(CATEGORY_BOOSTS)) {
        if (
          categories.some(
            (c) =>
              place.category!.toLowerCase().includes(c) ||
              c.includes(place.category!.toLowerCase())
          )
        ) {
          scores[archetype] += 1;
        }
      }
    }
  }

  // Find highest scoring archetype
  let bestArchetype = "Hidden-Gem Maximalist";
  let bestScore = -1;
  for (const [archetype, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestArchetype = archetype;
    }
  }

  return bestArchetype;
}
