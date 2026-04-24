import type { AppState, UserPlaceRating, Place, FriendProfile } from "./types";
import { computeTasteMatch } from "./matching";

/* ─── Types ─── */

export type TasteVector = Record<string, number>;

export type ScoreBreakdown = {
  categoryFit: number;
  labelAffinity: number;
  friendSignal: number;
  geographicFit: number;
  noveltyBonus: number;
  total: number;
};

export type TasteProfile = {
  categoryVector: TasteVector;
  labelVector: TasteVector;
  neighborhoodVector: TasteVector;
  centroidLat: number;
  centroidLng: number;
  spreadKm: number; // avg distance from centroid — how far user ranges
};

type CandidatePlace = {
  name: string;
  category?: string;
  businessType?: string;
  neighborhood?: string;
  lat: number;
  lng: number;
};

/* ─── Helpers ─── */

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Canonicalize category strings for vector keys */
function canonCat(cat: string): string {
  return cat.toLowerCase().split("::").pop()?.trim() ?? cat.toLowerCase().trim();
}

/* ─── Build Profile ─── */

export function buildTasteProfile(
  ratings: UserPlaceRating[],
  places: Record<string, Place>
): TasteProfile {
  const categoryVector: TasteVector = {};
  const labelVector: TasteVector = {};
  const neighborhoodVector: TasteVector = {};
  let totalWeight = 0;
  let latSum = 0;
  let lngSum = 0;

  for (const r of ratings) {
    const place = places[r.placeId];
    if (!place) continue;

    // Weight: Elo score normalized. Higher-ranked places contribute more.
    // Sentiment multiplier: liked=1.5, fine=0.8, disliked=0.3
    const sentimentMul =
      r.sentiment === "liked" ? 1.5 : r.sentiment === "fine" ? 0.8 : 0.3;
    const weight = (r.score / 1500) * sentimentMul;

    // Category
    if (place.category) {
      const key = canonCat(place.category);
      categoryVector[key] = (categoryVector[key] ?? 0) + weight;
    }

    // Labels
    for (const label of r.details.labels) {
      const key = label.toLowerCase();
      labelVector[key] = (labelVector[key] ?? 0) + weight;
    }

    // Neighborhood
    if (place.neighborhood) {
      const key = place.neighborhood.toLowerCase();
      neighborhoodVector[key] = (neighborhoodVector[key] ?? 0) + weight;
    }

    // Geographic centroid (weighted)
    latSum += place.lat * weight;
    lngSum += place.lng * weight;
    totalWeight += weight;
  }

  const centroidLat = totalWeight > 0 ? latSum / totalWeight : 1.3521;
  const centroidLng = totalWeight > 0 ? lngSum / totalWeight : 103.8198;

  // Compute average spread
  let distSum = 0;
  let distCount = 0;
  for (const r of ratings) {
    const place = places[r.placeId];
    if (!place) continue;
    distSum += haversineKm(centroidLat, centroidLng, place.lat, place.lng);
    distCount++;
  }
  const spreadKm = distCount > 0 ? distSum / distCount : 5;

  return {
    categoryVector,
    labelVector,
    neighborhoodVector,
    centroidLat,
    centroidLng,
    spreadKm,
  };
}

/* ─── Score a Candidate Place ─── */

export function scorePlaces(
  candidates: CandidatePlace[],
  profile: TasteProfile,
  state: AppState
): (CandidatePlace & { breakdown: ScoreBreakdown })[] {
  // Precompute friend data for collaborative signal
  const friends = Object.values(state.users).filter(
    (u): u is FriendProfile => "seeded" in u && u.seeded === true
  );
  const userRatings = Object.values(state.ratings)
    .filter((r) => r.userId === state.currentUserId)
    .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));

  // Friend match scores + their category preferences
  const friendData = friends.map((friend) => {
    const friendRatings = Object.values(state.ratings)
      .filter((r) => r.userId === friend.id)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
    const matchScore = computeTasteMatch(userRatings, friendRatings);
    const friendProfile = buildTasteProfile(friendRatings, state.places);
    return { friend, matchScore, profile: friendProfile, ratings: friendRatings };
  });

  // User's explored neighborhoods
  const exploredHoods = new Set<string>();
  for (const r of userRatings) {
    const p = state.places[r.placeId];
    if (p?.neighborhood) exploredHoods.add(p.neighborhood.toLowerCase());
  }

  // User's explored categories
  const exploredCats = new Set<string>();
  for (const r of userRatings) {
    const p = state.places[r.placeId];
    if (p?.category) exploredCats.add(canonCat(p.category));
  }

  return candidates.map((place) => {
    // 1. Category preference — rank-relative scoring (not cosine similarity)
    // Measures how much the user likes this type of place relative to their top category
    const catEntries = Object.entries(profile.categoryVector).sort((a, b) => b[1] - a[1]);
    const maxCatVal = catEntries.length > 0 ? catEntries[0][1] : 0;
    let categoryFit = 0.3;
    if (maxCatVal > 0) {
      const primaryKey = place.category ? canonCat(place.category) : "";
      const bizKey = place.businessType ? canonCat(place.businessType) : "";
      const primaryVal = primaryKey ? (profile.categoryVector[primaryKey] ?? 0) : 0;
      const bizVal = bizKey ? (profile.categoryVector[bizKey] ?? 0) : 0;
      const bestVal = Math.max(primaryVal, bizVal);
      if (bestVal > 0) {
        categoryFit = 0.4 + 0.6 * (bestVal / maxCatVal);
      }
    }

    // 2. Label affinity — average match against user's label preferences
    const impliedLabels = inferLabelsFromCategory(place.category ?? "");
    let labelAffinity = 0.3;
    if (impliedLabels.length > 0) {
      const labelEntries = Object.entries(profile.labelVector);
      const maxLabelVal = labelEntries.length > 0 ? Math.max(...labelEntries.map(([, v]) => v)) : 0;
      if (maxLabelVal > 0) {
        let matchScore = 0;
        for (const l of impliedLabels) {
          const val = profile.labelVector[l.toLowerCase()] ?? 0;
          matchScore += val / maxLabelVal;
        }
        labelAffinity = 0.3 + 0.7 * Math.min(matchScore / impliedLabels.length, 1);
      }
    }

    // 3. Collaborative friend signal — best friend match for this category
    let friendSignal = 0.2;
    for (const fd of friendData) {
      const catKey = canonCat(place.category ?? "");
      if (!catKey) continue;
      const friendMaxCat = Math.max(...Object.values(fd.profile.categoryVector), 0);
      if (friendMaxCat > 0) {
        const friendPref = (fd.profile.categoryVector[catKey] ?? 0) / friendMaxCat;
        const signal = friendPref * (fd.matchScore / 100);
        friendSignal = Math.max(friendSignal, 0.2 + 0.8 * signal);
      }
    }
    friendSignal = Math.min(friendSignal, 1);

    // 4. Geographic fit — Gaussian decay with wider spread for Singapore-scale distances
    const distKm = haversineKm(
      profile.centroidLat, profile.centroidLng,
      place.lat, place.lng
    );
    const effectiveSpread = Math.max(profile.spreadKm * 2, 5);
    const geographicFit = Math.exp(-(distKm * distKm) / (2 * effectiveSpread * effectiveSpread));

    // 5. Novelty bonus — new neighborhood or new category type
    const hoodNew = place.neighborhood
      ? !exploredHoods.has(place.neighborhood.toLowerCase())
      : false;
    const catNew = place.category
      ? !exploredCats.has(canonCat(place.category))
      : false;
    const noveltyBonus = (hoodNew ? 0.6 : 0) + (catNew ? 0.4 : 0);

    // Weighted combination with generous base for curated recommendations
    const total =
      0.30 * categoryFit +
      0.15 * labelAffinity +
      0.10 * friendSignal +
      0.15 * geographicFit +
      0.05 * noveltyBonus +
      0.25;

    const breakdown: ScoreBreakdown = {
      categoryFit: Math.round(categoryFit * 100),
      labelAffinity: Math.round(labelAffinity * 100),
      friendSignal: Math.round(friendSignal * 100),
      geographicFit: Math.round(geographicFit * 100),
      noveltyBonus: Math.round(noveltyBonus * 100),
      total: Math.max(40, Math.min(Math.round(total * 100), 98)),
    };

    return { ...place, breakdown };
  });
}

/* ─── Category → likely label mapping ─── */

function inferLabelsFromCategory(category: string): string[] {
  const cat = category.toLowerCase();
  const labels: string[] = [];

  if (cat.includes("park") || cat.includes("nature") || cat.includes("garden"))
    labels.push("calm", "walk", "solo wander");
  if (cat.includes("cafe") || cat.includes("coffee") || cat.includes("bakery"))
    labels.push("cozy", "work session", "long hang");
  if (cat.includes("hawker") || cat.includes("food"))
    labels.push("eat", "local favorite", "worth the queue");
  if (cat.includes("museum") || cat.includes("gallery") || cat.includes("art"))
    labels.push("learn", "calm", "solo wander");
  if (cat.includes("bar") || cat.includes("nightlife"))
    labels.push("late night", "friends", "chaotic");
  if (cat.includes("attraction") || cat.includes("landmark"))
    labels.push("iconic", "screenshot-worthy", "tourist classic");
  if (cat.includes("street") || cat.includes("market"))
    labels.push("weirdly charming", "walk", "hidden gem");
  if (cat.includes("hotel"))
    labels.push("luxe", "iconic", "date spot");
  if (cat.includes("beach") || cat.includes("waterfront"))
    labels.push("calm", "scenic", "friends");
  if (cat.includes("dining") || cat.includes("restaurant"))
    labels.push("eat", "date spot", "friends");
  if (cat.includes("mall") || cat.includes("shopping"))
    labels.push("quick stop", "friends");
  if (cat.includes("library"))
    labels.push("calm", "learn", "solo wander");
  if (cat.includes("temple") || cat.includes("heritage"))
    labels.push("learn", "calm", "hidden gem");

  return labels.length > 0 ? labels : ["walk"];
}

/* ─── Get user's top place locations for extra search centers ─── */

export function getExtraSearchCenters(
  ratings: UserPlaceRating[],
  places: Record<string, Place>,
  count: number = 3
): { name: string; lat: number; lng: number }[] {
  return ratings
    .filter((r) => r.sentiment === "liked")
    .slice(0, count)
    .map((r) => {
      const p = places[r.placeId];
      return p ? { name: p.name, lat: p.lat, lng: p.lng } : null;
    })
    .filter((x): x is { name: string; lat: number; lng: number } => x !== null);
}
