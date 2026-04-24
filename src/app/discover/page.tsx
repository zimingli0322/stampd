"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeArchetype } from "@/lib/archetypes";
import { computeTasteMatch } from "@/lib/matching";
import {
  buildTasteProfile,
  scorePlaces,
  getExtraSearchCenters,
  type ScoreBreakdown,
} from "@/lib/recommend";
import type {
  AppState,
  FriendProfile,
  UserPlaceRating,
  Place,
  Sentiment,
} from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";

/* ─── Types ─── */

type NearbyPlace = {
  externalId?: string;
  name: string;
  formattedAddress?: string;
  lat: number;
  lng: number;
  category?: string;
  businessType?: string;
  neighborhood?: string;
};

type FriendInsight = {
  friend: FriendProfile;
  matchScore: number;
  place: Place;
  friendRating: UserPlaceRating;
  userRating: UserPlaceRating;
  rankDiff: number;
  type: "underrated" | "agreed" | "overrated";
};

type ScoredNearby = NearbyPlace & {
  tasteFit: number;
  breakdown: ScoreBreakdown;
  zone: string;
};

/* ─── Search zones across Singapore ─── */

const SEARCH_ZONES: { name: string; lat: number; lng: number }[] = [
  { name: "Marina & Downtown", lat: 1.284, lng: 103.854 },
  { name: "East Coast & Katong", lat: 1.306, lng: 103.905 },
  { name: "Jurong & West", lat: 1.34, lng: 103.74 },
  { name: "Bishan & Central", lat: 1.355, lng: 103.848 },
  { name: "Woodlands & North", lat: 1.435, lng: 103.79 },
  { name: "Punggol & Northeast", lat: 1.405, lng: 103.91 },
  { name: "Sentosa & South", lat: 1.255, lng: 103.82 },
  { name: "Holland & Bukit Timah", lat: 1.32, lng: 103.79 },
];

/* ─── Archetype-specific search keywords ─── */

const ARCHETYPE_KEYWORDS: Record<string, string[]> = {
  "Hidden-Gem Maximalist": [
    "hidden cafe", "nature park", "art gallery", "local restaurant",
    "heritage trail", "independent bookshop",
  ],
  "Cafe Cartographer": [
    "specialty coffee", "bakery cafe", "brunch", "cozy cafe",
    "artisan coffee", "dessert cafe",
  ],
  "Hawker Loyalist": [
    "hawker centre", "food centre", "local food", "noodle",
    "satay", "dim sum",
  ],
  "Viewpoint Collector": [
    "rooftop bar", "nature park", "beach", "viewpoint garden",
    "observation deck", "waterfront walk",
  ],
  "Museum Drifter": [
    "museum gallery", "art exhibition", "heritage temple", "library",
    "cultural centre", "historic church",
  ],
  "Chaos Romantic": [
    "rooftop bar", "late night food", "live music", "street market",
    "comedy show", "jazz bar",
  ],
  "First-Time Icon": [
    "tourist attraction", "hotel rooftop", "landmark", "famous restaurant",
    "iconic building", "theme park",
  ],
};

const ARCHETYPE_TAGLINES: Record<string, string> = {
  "Hidden-Gem Maximalist": "You gravitate toward the unexpected.",
  "Cafe Cartographer": "Anywhere with good coffee and quiet corners.",
  "Viewpoint Collector": "If there's a view, you'll find it.",
  "Hawker Loyalist": "Food is the destination, always.",
  "Museum Drifter": "Culture and calm over crowds.",
  "Chaos Romantic": "You follow the noise and find the magic.",
  "First-Time Icon": "The classics exist for a reason.",
};

/* ─── Helpers ─── */

function computeFriendInsights(
  userRatings: UserPlaceRating[],
  friends: FriendProfile[],
  allRatings: Record<string, UserPlaceRating>,
  places: Record<string, Place>,
  matchScores: Map<string, number>
): FriendInsight[] {
  const insights: FriendInsight[] = [];
  for (const friend of friends) {
    const friendRatings = Object.values(allRatings)
      .filter((r) => r.userId === friend.id)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
    for (const fr of friendRatings) {
      const ur = userRatings.find((r) => r.placeId === fr.placeId);
      if (!ur || !ur.rank || !fr.rank) continue;
      const rankDiff = ur.rank - fr.rank;
      const place = places[fr.placeId];
      if (!place) continue;
      let type: FriendInsight["type"];
      if (rankDiff >= 3) type = "underrated";
      else if (Math.abs(rankDiff) <= 1) type = "agreed";
      else type = "overrated";
      insights.push({
        friend,
        matchScore: matchScores.get(friend.id) ?? 0,
        place,
        friendRating: fr,
        userRating: ur,
        rankDiff,
        type,
      });
    }
  }
  return insights.sort((a, b) => Math.abs(b.rankDiff) - Math.abs(a.rankDiff));
}

function sentimentLabel(s: Sentiment): string {
  return s === "liked"
    ? "loved"
    : s === "fine"
      ? "thought was fine"
      : "wasn't into";
}

function formatCategory(cat?: string): string {
  if (!cat) return "";
  const parts = cat.split("::");
  const last = parts[parts.length - 1].trim();
  return last.charAt(0).toUpperCase() + last.slice(1);
}

/* ─── Score breakdown labels ─── */

function topSignal(b: ScoreBreakdown): string {
  const signals = [
    { label: "Category match", value: b.categoryFit },
    { label: "Label fit", value: b.labelAffinity },
    { label: "Friend signal", value: b.friendSignal },
    { label: "Near your spots", value: b.geographicFit },
    { label: "New territory", value: b.noveltyBonus },
  ];
  signals.sort((a, b) => b.value - a.value);
  return signals[0].value > 0 ? signals[0].label : "Taste match";
}

/* ─── Components ─── */

function SentimentDot({ sentiment }: { sentiment: Sentiment }) {
  return (
    <span
      className="inline-block w-2 h-2 rounded-full shrink-0"
      style={{ backgroundColor: SENTIMENT_COLORS[sentiment] }}
    />
  );
}

function BreakdownBar({ breakdown }: { breakdown: ScoreBreakdown }) {
  const segments = [
    { key: "cat", value: breakdown.categoryFit, color: "#6366f1", label: "Category" },
    { key: "label", value: breakdown.labelAffinity, color: "#8b5cf6", label: "Labels" },
    { key: "friend", value: breakdown.friendSignal, color: "#ec4899", label: "Friends" },
    { key: "geo", value: breakdown.geographicFit, color: "#14b8a6", label: "Location" },
    { key: "novel", value: breakdown.noveltyBonus, color: "#f97316", label: "Novelty" },
  ].filter((s) => s.value > 0);

  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-1.5 rounded-full overflow-hidden bg-border">
        {segments.map((seg) => (
          <div
            key={seg.key}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${(seg.value / total) * 100}%`,
              backgroundColor: seg.color,
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5">
        {segments.map((seg) => (
          <span key={seg.key} className="text-[10px] text-muted flex items-center gap-1">
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: seg.color }}
            />
            {seg.label} {seg.value}%
          </span>
        ))}
      </div>
    </div>
  );
}

function SpotlightCard({
  place,
  archetype,
  zoneName,
}: {
  place: ScoredNearby;
  archetype: string;
  zoneName: string;
}) {
  return (
    <div className="bg-card-bg border border-border rounded-2xl p-6 sm:p-8">
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-6"
        style={{ fontFamily: "var(--font-syne)" }}
      >
        Top Pick For You
      </p>
      <h2
        className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2"
        style={{ fontFamily: "var(--font-syne)" }}
      >
        {place.name}
      </h2>
      <p className="text-sm text-muted mb-1">
        {[place.neighborhood, formatCategory(place.category)]
          .filter(Boolean)
          .join(" \u00B7 ")}
      </p>
      <p className="text-xs text-muted/50 mb-6">{zoneName}</p>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-foreground rounded-full transition-all duration-700"
            style={{ width: `${place.tasteFit}%` }}
          />
        </div>
        <span
          className="text-sm font-bold tabular-nums"
          style={{ fontFamily: "var(--font-syne)" }}
        >
          {place.tasteFit}%
        </span>
        <span className="text-xs text-muted">taste fit</span>
      </div>
      <div className="mb-6">
        <BreakdownBar breakdown={place.breakdown} />
      </div>
      <p className="text-sm text-muted leading-relaxed">
        As a{" "}
        <span className="text-foreground font-medium">{archetype}</span>,{" "}
        {ARCHETYPE_TAGLINES[archetype] ?? "this spot matches your vibe."}
      </p>
    </div>
  );
}

function FriendInsightCard({ insight }: { insight: FriendInsight }) {
  const { friend, place, friendRating, userRating, rankDiff, matchScore } =
    insight;
  const isUnderrated = rankDiff > 0;
  const copyLine = isUnderrated
    ? `${friend.displayName} has this at #${friendRating.rank} — you have it at #${userRating.rank}. Worth a second look?`
    : rankDiff === 0
      ? `You and ${friend.displayName} agree — #${userRating.rank} for both of you.`
      : `You rate this #${userRating.rank} but ${friend.displayName} has it at #${friendRating.rank}.`;
  return (
    <div className="bg-card-bg border border-border rounded-xl p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5"
          style={{ backgroundColor: friend.avatarColor }}
        >
          {friend.displayName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm">
              {friend.displayName}
            </span>
            <span className="text-xs text-muted">{matchScore}% match</span>
          </div>
          <p className="font-medium text-sm mb-1">{place.name}</p>
          <div className="flex items-center gap-3 text-xs text-muted mb-2">
            <span className="flex items-center gap-1">
              <SentimentDot sentiment={friendRating.sentiment} />
              {friend.displayName} {sentimentLabel(friendRating.sentiment)} it
            </span>
            <span className="flex items-center gap-1">
              <SentimentDot sentiment={userRating.sentiment} />
              You {sentimentLabel(userRating.sentiment)} it
            </span>
          </div>
          <p className="text-xs text-muted leading-relaxed">{copyLine}</p>
        </div>
        <div className="flex flex-col items-center gap-0.5 shrink-0">
          <span
            className="text-lg font-bold tabular-nums"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            #{friendRating.rank}
          </span>
          <span className="text-[10px] text-muted">
            {friend.displayName}&apos;s
          </span>
          <div className="w-px h-3 bg-border" />
          <span
            className="text-lg font-bold tabular-nums text-muted"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            #{userRating.rank}
          </span>
          <span className="text-[10px] text-muted">Yours</span>
        </div>
      </div>
    </div>
  );
}

function NearbyCard({ place }: { place: ScoredNearby }) {
  return (
    <div className="bg-card-bg border border-border rounded-xl p-4">
      <div className="flex items-center gap-4 mb-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{place.name}</p>
          <p className="text-xs text-muted truncate">
            {[place.neighborhood, formatCategory(place.category)]
              .filter(Boolean)
              .join(" \u00B7 ")}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p
            className="text-lg font-bold tabular-nums"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            {place.tasteFit}%
          </p>
          <p className="text-[10px] text-muted">{topSignal(place.breakdown)}</p>
        </div>
      </div>
      <BreakdownBar breakdown={place.breakdown} />
    </div>
  );
}

function ZoneSection({
  zone,
  places,
  isNew,
}: {
  zone: string;
  places: ScoredNearby[];
  isNew: boolean;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <h3
          className="text-sm font-bold"
          style={{ fontFamily: "var(--font-syne)" }}
        >
          {zone}
        </h3>
        {isNew && (
          <span className="text-[10px] font-semibold uppercase tracking-wider bg-foreground text-background px-2 py-0.5 rounded-full">
            New area
          </span>
        )}
      </div>
      <div className="space-y-2">
        {places.map((place, i) => (
          <NearbyCard key={`${zone}-${i}`} place={place} />
        ))}
      </div>
    </div>
  );
}

/* ─── Page ─── */

export default function DiscoverPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [zoneResults, setZoneResults] = useState<
    Record<string, NearbyPlace[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  const userRatings = useMemo(() => {
    if (!state) return [];
    return Object.values(state.ratings)
      .filter((r) => r.userId === state.currentUserId)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state]);

  const archetype = useMemo(() => {
    if (!state || userRatings.length === 0) return "Hidden-Gem Maximalist";
    return computeArchetype(userRatings, state.places);
  }, [state, userRatings]);

  const tasteProfile = useMemo(() => {
    if (!state || userRatings.length === 0) return null;
    return buildTasteProfile(userRatings, state.places);
  }, [state, userRatings]);

  const friends = useMemo(() => {
    if (!state) return [];
    return Object.values(state.users).filter(
      (u): u is FriendProfile => "seeded" in u && u.seeded === true
    );
  }, [state]);

  const matchScores = useMemo(() => {
    if (!state || userRatings.length === 0)
      return new Map<string, number>();
    const scores = new Map<string, number>();
    for (const friend of friends) {
      const friendRats = Object.values(state.ratings)
        .filter((r) => r.userId === friend.id)
        .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
      scores.set(friend.id, computeTasteMatch(userRatings, friendRats));
    }
    return scores;
  }, [state, friends, userRatings]);

  const exploredNeighborhoods = useMemo(() => {
    if (!state) return new Set<string>();
    const hoods = new Set<string>();
    for (const r of userRatings) {
      const p = state.places[r.placeId];
      if (p?.neighborhood) hoods.add(p.neighborhood.toLowerCase());
    }
    return hoods;
  }, [state, userRatings]);

  // Fetch: multiple keywords per zone + extra centers from user's top places
  const fetchAllZones = useCallback(async () => {
    if (!state) return;
    setLoading(true);
    setError(null);

    const userPlaceNames = new Set(
      Object.values(state.places).map((p) => p.name.toLowerCase())
    );

    const keywords =
      ARCHETYPE_KEYWORDS[archetype] ??
      ARCHETYPE_KEYWORDS["Hidden-Gem Maximalist"];

    // Extra search centers near user's top-rated places
    const extraCenters = getExtraSearchCenters(
      userRatings,
      state.places,
      3
    ).map((c) => ({ name: `Near ${c.name}`, lat: c.lat, lng: c.lng }));

    const allCenters = [
      ...SEARCH_ZONES,
      ...extraCenters,
    ];

    try {
      // Fire 2 keywords per zone center in parallel
      const fetches = allCenters.flatMap((zone) => {
        // Pick 2 different keywords for variety
        const kw1 = keywords[Math.abs(hashCode(zone.name)) % keywords.length];
        const kw2 =
          keywords[
            (Math.abs(hashCode(zone.name)) + 1) % keywords.length
          ];
        return [kw1, kw2].map(async (keyword) => {
          const res = await fetch(
            `/api/grab/nearby?keyword=${encodeURIComponent(keyword)}&location=${zone.lat},${zone.lng}&limit=8`
          );
          if (!res.ok) return { zone: zone.name, places: [] as NearbyPlace[] };
          const data = await res.json();
          const places: NearbyPlace[] = (data.results ?? []).filter(
            (p: NearbyPlace) =>
              !userPlaceNames.has(p.name.toLowerCase())
          );
          return { zone: zone.name, places };
        });
      });

      const results = await Promise.allSettled(fetches);
      const zoneMap: Record<string, NearbyPlace[]> = {};
      const seenNames = new Set<string>();

      for (const r of results) {
        if (r.status === "fulfilled" && r.value.places.length > 0) {
          const zone = r.value.zone;
          if (!zoneMap[zone]) zoneMap[zone] = [];
          for (const p of r.value.places) {
            const key = p.name.toLowerCase();
            if (seenNames.has(key)) continue;
            seenNames.add(key);
            zoneMap[zone].push(p);
          }
        }
      }
      setZoneResults(zoneMap);
    } catch {
      setError("Couldn't load recommendations");
    } finally {
      setLoading(false);
    }
  }, [state, archetype, userRatings]);

  useEffect(() => {
    if (state) fetchAllZones();
  }, [state, fetchAllZones]);

  // Score all places using the recommendation engine
  const scoredByZone = useMemo(() => {
    if (!state || !tasteProfile) return {} as Record<string, ScoredNearby[]>;
    const result: Record<string, ScoredNearby[]> = {};
    for (const [zone, places] of Object.entries(zoneResults)) {
      const scored = scorePlaces(places, tasteProfile, state);
      result[zone] = scored
        .map((p) => ({
          ...p,
          tasteFit: p.breakdown.total,
          zone,
        }))
        .sort((a, b) => b.tasteFit - a.tasteFit)
        .slice(0, 4);
    }
    return result;
  }, [zoneResults, state, tasteProfile]);

  const zoneExploredStatus = useMemo(() => {
    const status: Record<string, boolean> = {};
    for (const [zone, places] of Object.entries(scoredByZone)) {
      const newCount = places.filter(
        (p) =>
          !exploredNeighborhoods.has((p.neighborhood ?? "").toLowerCase())
      ).length;
      status[zone] = newCount > places.length / 2;
    }
    return status;
  }, [scoredByZone, exploredNeighborhoods]);

  const topPick = useMemo(() => {
    let best: ScoredNearby | null = null;
    let bestScore = 0;
    for (const places of Object.values(scoredByZone)) {
      for (const p of places) {
        if (p.tasteFit > bestScore) {
          bestScore = p.tasteFit;
          best = p;
        }
      }
    }
    return best;
  }, [scoredByZone]);

  const friendInsights = useMemo(() => {
    if (!state) return [];
    return computeFriendInsights(
      userRatings,
      friends,
      state.ratings,
      state.places,
      matchScores
    );
  }, [state, userRatings, friends, matchScores]);

  const topInsights = useMemo(() => {
    const seen = new Set<string>();
    return friendInsights
      .filter((i) => i.type === "underrated")
      .filter((i) => {
        if (seen.has(i.friend.id)) return false;
        seen.add(i.friend.id);
        return true;
      })
      .slice(0, 3);
  }, [friendInsights]);

  const agreements = useMemo(() => {
    const seen = new Set<string>();
    return friendInsights
      .filter(
        (i) => i.type === "agreed" && (i.userRating.rank ?? 99) <= 5
      )
      .filter((i) => {
        if (seen.has(i.friend.id)) return false;
        seen.add(i.friend.id);
        return true;
      })
      .slice(0, 2);
  }, [friendInsights]);

  const exploredCount = exploredNeighborhoods.size;
  const totalZonesWithResults = Object.keys(scoredByZone).length;
  const newZoneCount = Object.values(zoneExploredStatus).filter(
    Boolean
  ).length;

  // Taste profile stats for display
  const topCategories = useMemo(() => {
    if (!tasteProfile) return [];
    return Object.entries(tasteProfile.categoryVector)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cat, weight]) => {
        const total = Object.values(tasteProfile.categoryVector).reduce(
          (s, v) => s + v,
          0
        );
        return {
          category: cat.charAt(0).toUpperCase() + cat.slice(1),
          percent: Math.round((weight / total) * 100),
        };
      });
  }, [tasteProfile]);

  if (!state) {
    return (
      <>
        <Nav />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-muted">Loading...</p>
        </main>
      </>
    );
  }

  const sortedZones = Object.keys(scoredByZone).sort((a, b) => {
    // Sort by best score in zone
    const aMax = scoredByZone[a]?.[0]?.tasteFit ?? 0;
    const bMax = scoredByZone[b]?.[0]?.tasteFit ?? 0;
    return bMax - aMax;
  });

  return (
    <>
      <Nav />
      <main className="flex-1 bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1
            className="text-2xl font-bold mb-1"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            Discover
          </h1>
          <p className="text-sm text-muted mb-2">
            Personalized for your{" "}
            <span className="font-medium text-foreground">{archetype}</span>{" "}
            taste, powered by GrabMaps
          </p>

          {/* Taste vector summary */}
          {!loading && topCategories.length > 0 && (
            <div className="bg-card-bg border border-border rounded-xl p-4 mb-6">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted mb-3"
                style={{ fontFamily: "var(--font-syne)" }}
              >
                Your Taste Vector
              </p>
              <div className="flex flex-wrap gap-2">
                {topCategories.map((c) => (
                  <div
                    key={c.category}
                    className="flex items-center gap-1.5 bg-background rounded-lg px-2.5 py-1.5"
                  >
                    <span className="text-xs font-medium">{c.category}</span>
                    <span className="text-[10px] text-muted tabular-nums">
                      {c.percent}%
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted mt-2">
                Built from {userRatings.length} rated places, weighted by Elo
                score. Scored via cosine similarity.
              </p>
            </div>
          )}

          {!loading && (
            <div className="flex items-center gap-4 mb-8 text-xs text-muted">
              <span>{exploredCount} neighborhoods explored</span>
              <span className="w-px h-3 bg-border" />
              <span>{newZoneCount} new areas to try</span>
              <span className="w-px h-3 bg-border" />
              <span>{totalZonesWithResults} zones scanned</span>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-5 h-5 border-2 border-muted border-t-foreground rounded-full animate-spin" />
              <p className="text-xs text-muted">
                Scanning Singapore for your next spots...
              </p>
            </div>
          )}

          {error && (
            <div className="bg-card-bg border border-border rounded-xl p-6 text-center mb-8">
              <p className="text-sm text-muted mb-3">{error}</p>
              <button
                onClick={fetchAllZones}
                className="text-sm font-medium text-foreground underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && topPick && (
            <div className="mb-8">
              <SpotlightCard
                place={topPick}
                archetype={archetype}
                zoneName={topPick.zone}
              />
            </div>
          )}

          {topInsights.length > 0 && (
            <div className="mb-8">
              <h2
                className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-1"
                style={{ fontFamily: "var(--font-syne)" }}
              >
                Where Friends Disagree
              </h2>
              <p className="text-xs text-muted mb-4">
                Places your friends rate higher than you — hidden gems?
              </p>
              <div className="space-y-3">
                {topInsights.map((insight, i) => (
                  <FriendInsightCard key={i} insight={insight} />
                ))}
              </div>
            </div>
          )}

          {agreements.length > 0 && (
            <div className="mb-8">
              <h2
                className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-4"
                style={{ fontFamily: "var(--font-syne)" }}
              >
                Where You Agree
              </h2>
              <div className="space-y-3">
                {agreements.map((insight, i) => (
                  <FriendInsightCard key={i} insight={insight} />
                ))}
              </div>
            </div>
          )}

          {!loading && sortedZones.length > 0 && (
            <div className="mb-8">
              <h2
                className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-6"
                style={{ fontFamily: "var(--font-syne)" }}
              >
                Explore Across Singapore
              </h2>
              {sortedZones.map((zone) => (
                <ZoneSection
                  key={zone}
                  zone={zone}
                  places={scoredByZone[zone]}
                  isNew={zoneExploredStatus[zone]}
                />
              ))}
            </div>
          )}

          <div className="border-t border-border pt-6">
            <h2
              className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-4"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              Your Taste Circle
            </h2>
            <div className="space-y-2">
              {friends
                .sort(
                  (a, b) =>
                    (matchScores.get(b.id) ?? 0) -
                    (matchScores.get(a.id) ?? 0)
                )
                .map((friend) => {
                  const friendRatings = Object.values(state.ratings)
                    .filter((r) => r.userId === friend.id)
                    .sort(
                      (a, b) => (a.rank ?? 999) - (b.rank ?? 999)
                    );
                  const topPlace = friendRatings[0]
                    ? state.places[friendRatings[0].placeId]
                    : null;
                  return (
                    <div
                      key={friend.id}
                      className="bg-card-bg border border-border rounded-xl p-4 flex items-center gap-3"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: friend.avatarColor }}
                      >
                        {friend.displayName[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">
                            {friend.displayName}
                          </span>
                          <span className="text-xs text-muted">
                            {friend.archetype}
                          </span>
                        </div>
                        <p className="text-xs text-muted truncate">
                          Top pick: {topPlace?.name ?? "—"}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className="text-lg font-bold tabular-nums"
                          style={{ fontFamily: "var(--font-syne)" }}
                        >
                          {matchScores.get(friend.id) ?? 0}%
                        </p>
                        <p className="text-[10px] text-muted">match</p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

/* ─── Utility ─── */

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++)
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
