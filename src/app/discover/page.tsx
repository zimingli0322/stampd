"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeArchetype } from "@/lib/archetypes";
import { computeTasteMatch } from "@/lib/matching";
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
  zone: string;
  friendPredictions: { friend: FriendProfile; wouldLike: boolean }[];
};

/* ─── Search zones across Singapore ─── */

const SEARCH_ZONES: { name: string; lat: number; lng: number }[] = [
  { name: "Marina & Downtown", lat: 1.2840, lng: 103.8540 },
  { name: "East Coast & Katong", lat: 1.3060, lng: 103.9050 },
  { name: "Jurong & West", lat: 1.3400, lng: 103.7400 },
  { name: "Bishan & Central", lat: 1.3550, lng: 103.8480 },
  { name: "Woodlands & North", lat: 1.4350, lng: 103.7900 },
  { name: "Punggol & Northeast", lat: 1.4050, lng: 103.9100 },
  { name: "Sentosa & South", lat: 1.2550, lng: 103.8200 },
  { name: "Holland & Bukit Timah", lat: 1.3200, lng: 103.7900 },
];

/* ─── Archetype-specific search keywords ─── */

const ARCHETYPE_KEYWORDS: Record<string, string[]> = {
  "Hidden-Gem Maximalist": ["hidden cafe", "nature park", "art gallery", "local restaurant"],
  "Cafe Cartographer": ["specialty coffee", "bakery cafe", "brunch", "cozy cafe"],
  "Hawker Loyalist": ["hawker centre", "food centre", "local food", "noodle"],
  "Viewpoint Collector": ["rooftop bar", "nature park", "beach", "viewpoint garden"],
  "Museum Drifter": ["museum gallery", "art exhibition", "heritage temple", "library"],
  "Chaos Romantic": ["rooftop bar", "late night food", "live music", "street market"],
  "First-Time Icon": ["tourist attraction", "hotel rooftop", "landmark", "famous restaurant"],
};

/* ─── Category boosts for scoring ─── */

const CATEGORY_BOOSTS: Record<string, string[]> = {
  "Hidden-Gem Maximalist": ["park", "street", "market", "art", "nature", "gallery", "heritage"],
  "Cafe Cartographer": ["cafe", "coffee", "bakery", "food and beverage", "brunch"],
  "Hawker Loyalist": ["hawker", "food court", "food", "restaurant", "noodle"],
  "Viewpoint Collector": ["park", "viewpoint", "waterfront", "attraction", "beach", "garden", "rooftop"],
  "Museum Drifter": ["museum", "gallery", "art", "heritage", "temple", "library"],
  "Chaos Romantic": ["bar", "nightlife", "street", "market", "live music", "entertainment"],
  "First-Time Icon": ["attraction", "hotel", "mall", "landmark", "tourism", "famous"],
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

function scoreTasteFit(place: NearbyPlace, archetype: string): number {
  const boosts = CATEGORY_BOOSTS[archetype] ?? [];
  const cat = (place.category ?? "").toLowerCase();
  const biz = (place.businessType ?? "").toLowerCase();
  const name = place.name.toLowerCase();

  let score = 50; // higher base since we're already keyword-targeted
  let matched = false;
  for (const boost of boosts) {
    if (cat.includes(boost) || biz.includes(boost) || name.includes(boost)) {
      score += 25;
      matched = true;
      break;
    }
  }
  // Secondary category match bonus
  if (matched) {
    const secondMatch = boosts.filter(
      (b) => cat.includes(b) || biz.includes(b)
    ).length;
    score += Math.min(secondMatch * 5, 15);
  }

  return Math.min(score, 95);
}

function predictFriendWouldLike(place: NearbyPlace, friendArchetype: string): boolean {
  const boosts = CATEGORY_BOOSTS[friendArchetype] ?? [];
  const cat = (place.category ?? "").toLowerCase();
  const biz = (place.businessType ?? "").toLowerCase();
  return boosts.some((b) => cat.includes(b) || biz.includes(b));
}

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
      insights.push({ friend, matchScore: matchScores.get(friend.id) ?? 0, place, friendRating: fr, userRating: ur, rankDiff, type });
    }
  }
  return insights.sort((a, b) => Math.abs(b.rankDiff) - Math.abs(a.rankDiff));
}

function sentimentLabel(s: Sentiment): string {
  return s === "liked" ? "loved" : s === "fine" ? "thought was fine" : "wasn't into";
}

function formatCategory(cat?: string): string {
  if (!cat) return "";
  // "food and beverage::cafe" → "Cafe"
  const parts = cat.split("::");
  const last = parts[parts.length - 1].trim();
  return last.charAt(0).toUpperCase() + last.slice(1);
}

/* ─── Components ─── */

function SentimentDot({ sentiment }: { sentiment: Sentiment }) {
  return (
    <span className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SENTIMENT_COLORS[sentiment] }} />
  );
}

function ZoneSection({ zone, places, isNew }: { zone: string; places: ScoredNearby[]; isNew: boolean }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-sm font-bold" style={{ fontFamily: "var(--font-syne)" }}>{zone}</h3>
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

function SpotlightCard({ place, archetype, zoneName }: { place: ScoredNearby; archetype: string; zoneName: string }) {
  const friendsWhoWouldLike = place.friendPredictions.filter((f) => f.wouldLike);
  return (
    <div className="bg-card-bg border border-border rounded-2xl p-6 sm:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-6" style={{ fontFamily: "var(--font-syne)" }}>
        Top Pick For You
      </p>
      <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2" style={{ fontFamily: "var(--font-syne)" }}>
        {place.name}
      </h2>
      <p className="text-sm text-muted mb-1">
        {[place.neighborhood, formatCategory(place.category)].filter(Boolean).join(" \u00B7 ")}
      </p>
      <p className="text-xs text-muted/50 mb-6">{zoneName}</p>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
          <div className="h-full bg-foreground rounded-full transition-all duration-700" style={{ width: `${place.tasteFit}%` }} />
        </div>
        <span className="text-sm font-bold tabular-nums" style={{ fontFamily: "var(--font-syne)" }}>{place.tasteFit}%</span>
        <span className="text-xs text-muted">taste fit</span>
      </div>
      <p className="text-sm text-muted leading-relaxed mb-6">
        As a <span className="text-foreground font-medium">{archetype}</span>, {ARCHETYPE_TAGLINES[archetype] ?? "this spot matches your vibe."}
      </p>
      {friendsWhoWouldLike.length > 0 && (
        <div className="border-t border-border pt-4">
          <p className="text-xs text-muted mb-3">Friends who&apos;d probably love this</p>
          <div className="flex gap-2">
            {friendsWhoWouldLike.map(({ friend }) => (
              <div key={friend.id} className="flex items-center gap-2 bg-background rounded-lg px-3 py-1.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ backgroundColor: friend.avatarColor }}>
                  {friend.displayName[0]}
                </div>
                <span className="text-xs font-medium">{friend.displayName}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FriendInsightCard({ insight }: { insight: FriendInsight }) {
  const { friend, place, friendRating, userRating, rankDiff, matchScore } = insight;
  const isUnderrated = rankDiff > 0;
  const copyLine = isUnderrated
    ? `${friend.displayName} has this at #${friendRating.rank} — you have it at #${userRating.rank}. Worth a second look?`
    : rankDiff === 0
      ? `You and ${friend.displayName} agree — #${userRating.rank} for both of you.`
      : `You rate this #${userRating.rank} but ${friend.displayName} has it at #${friendRating.rank}.`;
  return (
    <div className="bg-card-bg border border-border rounded-xl p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5" style={{ backgroundColor: friend.avatarColor }}>
          {friend.displayName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm">{friend.displayName}</span>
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
          <span className="text-lg font-bold tabular-nums" style={{ fontFamily: "var(--font-syne)" }}>#{friendRating.rank}</span>
          <span className="text-[10px] text-muted">{friend.displayName}&apos;s</span>
          <div className="w-px h-3 bg-border" />
          <span className="text-lg font-bold tabular-nums text-muted" style={{ fontFamily: "var(--font-syne)" }}>#{userRating.rank}</span>
          <span className="text-[10px] text-muted">Yours</span>
        </div>
      </div>
    </div>
  );
}

function NearbyCard({ place }: { place: ScoredNearby }) {
  const friendsWhoWouldLike = place.friendPredictions.filter((f) => f.wouldLike);
  return (
    <div className="bg-card-bg border border-border rounded-xl p-4 flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{place.name}</p>
        <p className="text-xs text-muted truncate">
          {[place.neighborhood, formatCategory(place.category)].filter(Boolean).join(" \u00B7 ")}
        </p>
        {friendsWhoWouldLike.length > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            {friendsWhoWouldLike.map(({ friend }) => (
              <div key={friend.id} className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px] font-bold" style={{ backgroundColor: friend.avatarColor }} title={`${friend.displayName} would probably like this`}>
                {friend.displayName[0]}
              </div>
            ))}
            <span className="text-[10px] text-muted ml-1">would like this</span>
          </div>
        )}
      </div>
      <div className="text-right shrink-0">
        <p className="text-lg font-bold tabular-nums" style={{ fontFamily: "var(--font-syne)" }}>{place.tasteFit}%</p>
        <p className="text-[10px] text-muted">fit</p>
      </div>
    </div>
  );
}

/* ─── Page ─── */

export default function DiscoverPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [zoneResults, setZoneResults] = useState<Record<string, NearbyPlace[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { setState(loadState()); }, []);

  const userRatings = useMemo(() => {
    if (!state) return [];
    return Object.values(state.ratings).filter((r) => r.userId === state.currentUserId).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state]);

  const archetype = useMemo(() => {
    if (!state || userRatings.length === 0) return "Hidden-Gem Maximalist";
    return computeArchetype(userRatings, state.places);
  }, [state, userRatings]);

  const friends = useMemo(() => {
    if (!state) return [];
    return Object.values(state.users).filter((u): u is FriendProfile => "seeded" in u && u.seeded === true);
  }, [state]);

  const matchScores = useMemo(() => {
    if (!state || userRatings.length === 0) return new Map<string, number>();
    const scores = new Map<string, number>();
    for (const friend of friends) {
      const friendRats = Object.values(state.ratings).filter((r) => r.userId === friend.id).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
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

  // Fetch using keyword search per archetype across all zones
  const fetchAllZones = useCallback(async () => {
    if (!state) return;
    setLoading(true);
    setError(null);

    const userPlaceNames = new Set(
      Object.values(state.places).map((p) => p.name.toLowerCase())
    );

    const keywords = ARCHETYPE_KEYWORDS[archetype] ?? ARCHETYPE_KEYWORDS["Hidden-Gem Maximalist"];

    try {
      // For each zone, pick a keyword and search. Rotate keywords across zones for diversity.
      const fetches = SEARCH_ZONES.map(async (zone, zoneIdx) => {
        const keyword = keywords[zoneIdx % keywords.length];
        const res = await fetch(
          `/api/grab/nearby?keyword=${encodeURIComponent(keyword)}&location=${zone.lat},${zone.lng}&limit=6`
        );
        if (!res.ok) return { zone: zone.name, places: [] as NearbyPlace[] };
        const data = await res.json();
        const places: NearbyPlace[] = (data.results ?? []).filter(
          (p: NearbyPlace) => !userPlaceNames.has(p.name.toLowerCase())
        );
        return { zone: zone.name, places };
      });

      const results = await Promise.allSettled(fetches);
      const zoneMap: Record<string, NearbyPlace[]> = {};
      // Deduplicate across zones by name
      const seenNames = new Set<string>();
      for (const r of results) {
        if (r.status === "fulfilled" && r.value.places.length > 0) {
          const deduped = r.value.places.filter((p) => {
            const key = p.name.toLowerCase();
            if (seenNames.has(key)) return false;
            seenNames.add(key);
            return true;
          });
          if (deduped.length > 0) zoneMap[r.value.zone] = deduped;
        }
      }
      setZoneResults(zoneMap);
    } catch {
      setError("Couldn't load recommendations");
    } finally {
      setLoading(false);
    }
  }, [state, archetype]);

  useEffect(() => { if (state) fetchAllZones(); }, [state, fetchAllZones]);

  const scoredByZone = useMemo(() => {
    const result: Record<string, ScoredNearby[]> = {};
    for (const [zone, places] of Object.entries(zoneResults)) {
      result[zone] = places
        .map((p) => ({
          ...p, tasteFit: scoreTasteFit(p, archetype), zone,
          friendPredictions: friends.map((f) => ({ friend: f, wouldLike: predictFriendWouldLike(p, f.archetype) })),
        }))
        .sort((a, b) => b.tasteFit - a.tasteFit)
        .slice(0, 3);
    }
    return result;
  }, [zoneResults, archetype, friends]);

  const zoneExploredStatus = useMemo(() => {
    const status: Record<string, boolean> = {};
    for (const [zone, places] of Object.entries(scoredByZone)) {
      const newCount = places.filter((p) => !exploredNeighborhoods.has((p.neighborhood ?? "").toLowerCase())).length;
      status[zone] = newCount > places.length / 2;
    }
    return status;
  }, [scoredByZone, exploredNeighborhoods]);

  const topPick = useMemo(() => {
    let best: ScoredNearby | null = null;
    let bestScore = 0;
    for (const places of Object.values(scoredByZone)) {
      for (const p of places) {
        const isNew = !exploredNeighborhoods.has((p.neighborhood ?? "").toLowerCase());
        const adjusted = p.tasteFit + (isNew ? 10 : 0);
        if (adjusted > bestScore) { bestScore = adjusted; best = { ...p, tasteFit: adjusted }; }
      }
    }
    return best;
  }, [scoredByZone, exploredNeighborhoods]);

  const friendInsights = useMemo(() => {
    if (!state) return [];
    return computeFriendInsights(userRatings, friends, state.ratings, state.places, matchScores);
  }, [state, userRatings, friends, matchScores]);

  const topInsights = useMemo(() => {
    const seen = new Set<string>();
    return friendInsights.filter((i) => i.type === "underrated").filter((i) => { if (seen.has(i.friend.id)) return false; seen.add(i.friend.id); return true; }).slice(0, 3);
  }, [friendInsights]);

  const agreements = useMemo(() => {
    const seen = new Set<string>();
    return friendInsights.filter((i) => i.type === "agreed" && (i.userRating.rank ?? 99) <= 5).filter((i) => { if (seen.has(i.friend.id)) return false; seen.add(i.friend.id); return true; }).slice(0, 2);
  }, [friendInsights]);

  const exploredCount = exploredNeighborhoods.size;
  const totalZonesWithResults = Object.keys(scoredByZone).length;
  const newZoneCount = Object.values(zoneExploredStatus).filter(Boolean).length;

  if (!state) {
    return (<><Nav /><main className="flex-1 flex items-center justify-center"><p className="text-muted">Loading...</p></main></>);
  }

  const sortedZones = Object.keys(scoredByZone).sort((a, b) => {
    const aNew = zoneExploredStatus[a] ? 1 : 0;
    const bNew = zoneExploredStatus[b] ? 1 : 0;
    return bNew - aNew;
  });

  return (
    <>
      <Nav />
      <main className="flex-1 bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "var(--font-syne)" }}>Discover</h1>
          <p className="text-sm text-muted mb-2">
            Personalized for your <span className="font-medium text-foreground">{archetype}</span> taste, powered by GrabMaps
          </p>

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
              <p className="text-xs text-muted">Scanning Singapore for your next spots...</p>
            </div>
          )}

          {error && (
            <div className="bg-card-bg border border-border rounded-xl p-6 text-center mb-8">
              <p className="text-sm text-muted mb-3">{error}</p>
              <button onClick={fetchAllZones} className="text-sm font-medium text-foreground underline underline-offset-2">Try again</button>
            </div>
          )}

          {!loading && topPick && (
            <div className="mb-8"><SpotlightCard place={topPick} archetype={archetype} zoneName={topPick.zone} /></div>
          )}

          {topInsights.length > 0 && (
            <div className="mb-8">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-1" style={{ fontFamily: "var(--font-syne)" }}>Where Friends Disagree</h2>
              <p className="text-xs text-muted mb-4">Places your friends rate higher than you — hidden gems?</p>
              <div className="space-y-3">{topInsights.map((insight, i) => (<FriendInsightCard key={i} insight={insight} />))}</div>
            </div>
          )}

          {agreements.length > 0 && (
            <div className="mb-8">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-4" style={{ fontFamily: "var(--font-syne)" }}>Where You Agree</h2>
              <div className="space-y-3">{agreements.map((insight, i) => (<FriendInsightCard key={i} insight={insight} />))}</div>
            </div>
          )}

          {!loading && sortedZones.length > 0 && (
            <div className="mb-8">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-6" style={{ fontFamily: "var(--font-syne)" }}>Explore Across Singapore</h2>
              {sortedZones.map((zone) => (
                <ZoneSection key={zone} zone={zone} places={scoredByZone[zone]} isNew={zoneExploredStatus[zone]} />
              ))}
            </div>
          )}

          <div className="border-t border-border pt-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted mb-4" style={{ fontFamily: "var(--font-syne)" }}>Your Taste Circle</h2>
            <div className="space-y-2">
              {friends.sort((a, b) => (matchScores.get(b.id) ?? 0) - (matchScores.get(a.id) ?? 0)).map((friend) => {
                const friendRatings = Object.values(state.ratings).filter((r) => r.userId === friend.id).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
                const topPlace = friendRatings[0] ? state.places[friendRatings[0].placeId] : null;
                return (
                  <div key={friend.id} className="bg-card-bg border border-border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: friend.avatarColor }}>{friend.displayName[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{friend.displayName}</span>
                        <span className="text-xs text-muted">{friend.archetype}</span>
                      </div>
                      <p className="text-xs text-muted truncate">Top pick: {topPlace?.name ?? "—"}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold tabular-nums" style={{ fontFamily: "var(--font-syne)" }}>{matchScores.get(friend.id) ?? 0}%</p>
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
