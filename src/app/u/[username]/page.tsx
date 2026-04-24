"use client";

import { use, useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeArchetype } from "@/lib/archetypes";
import { computeDisplayScores } from "@/lib/ranking";
import { computeTasteMatch } from "@/lib/matching";
import { buildTasteProfile, scorePlaces, type ScoreBreakdown } from "@/lib/recommend";
import type {
  AppState,
  FriendProfile,
  UserProfile,
  UserPlaceRating,
  Place,
} from "@/lib/types";
import HeatprintMap from "@/components/wrapped/HeatprintMap";

/* ─── Archetype taglines (shared with wrapped) ─── */

const ARCHETYPE_META: Record<string, { tagline: string; color: string }> = {
  "Hidden-Gem Maximalist": {
    tagline:
      "Tourist traps? Hard pass. Your map is full of side streets and secret spots.",
    color: "#5b21b6",
  },
  "Cafe Cartographer": {
    tagline:
      "If it has wifi, oat milk, and natural light — you've already been.",
    color: "#92400e",
  },
  "Viewpoint Collector": {
    tagline:
      "You chase skylines and golden hours. Every view is worth the climb.",
    color: "#0c4a6e",
  },
  "Hawker Loyalist": {
    tagline:
      "You know which stall, which dish, which uncle. This is devotion.",
    color: "#991b1b",
  },
  "Museum Drifter": {
    tagline: "Art, history, quiet corners. You see what others rush past.",
    color: "#1e293b",
  },
  "Chaos Romantic": {
    tagline:
      "Midnight plans, wrong turns, best memories. You thrive in beautiful chaos.",
    color: "#9f1239",
  },
  "First-Time Icon": {
    tagline:
      "Marina Bay Sands at sunset? Yes please. The classics hit different.",
    color: "#065f46",
  },
};

function SentimentDot({ sentiment }: { sentiment: string }) {
  const color =
    sentiment === "liked"
      ? "bg-liked"
      : sentiment === "fine"
        ? "bg-fine"
        : "bg-disliked";
  return (
    <span className={`inline-block w-2 h-2 rounded-full ${color}`} />
  );
}

/* ─── Go Together Recommendations ─── */

type GoTogetherPlace = {
  name: string;
  neighborhood?: string;
  category?: string;
  combinedFit: number;
  breakdown: ScoreBreakdown;
};

const GO_TOGETHER_CATEGORIES: {
  key: string;
  label: string;
  keywords: string[];
}[] = [
  {
    key: "food",
    label: "Food",
    keywords: ["restaurant", "hawker centre", "cafe brunch", "local food"],
  },
  {
    key: "drinks",
    label: "Drinks",
    keywords: ["bar cocktail", "rooftop bar", "wine bar", "craft beer"],
  },
  {
    key: "activity",
    label: "Activity",
    keywords: ["park nature", "museum gallery", "attraction", "waterfront walk"],
  },
];

function GoTogetherSection({
  state,
  currentUserRatings,
  friendRatings,
  friendName,
}: {
  state: AppState;
  currentUserRatings: UserPlaceRating[];
  friendRatings: UserPlaceRating[];
  friendName: string;
}) {
  const [results, setResults] = useState<Record<string, GoTogetherPlace[]>>({});
  const [loading, setLoading] = useState(true);

  const userProfile = useMemo(
    () => buildTasteProfile(currentUserRatings, state.places),
    [currentUserRatings, state.places]
  );
  const friendProfile = useMemo(
    () => buildTasteProfile(friendRatings, state.places),
    [friendRatings, state.places]
  );

  // Midpoint between both users' taste centroids
  const midLat = (userProfile.centroidLat + friendProfile.centroidLat) / 2;
  const midLng = (userProfile.centroidLng + friendProfile.centroidLng) / 2;

  const existingNames = useMemo(() => {
    return new Set(Object.values(state.places).map((p) => p.name.toLowerCase()));
  }, [state.places]);

  const fetchRecs = useCallback(async () => {
    setLoading(true);
    const catResults: Record<string, GoTogetherPlace[]> = {};

    const fetches = GO_TOGETHER_CATEGORIES.map(async (cat) => {
      const keyword = cat.keywords[0];
      try {
        const res = await fetch(
          `/api/grab/nearby?keyword=${encodeURIComponent(keyword)}&location=${midLat},${midLng}&limit=10`
        );
        if (!res.ok) return { key: cat.key, places: [] };
        const data = await res.json();
        type RawPlace = { name: string; lat: number; lng: number; category?: string; businessType?: string; neighborhood?: string };
        const raw: RawPlace[] = (data.results ?? []).filter(
          (p: RawPlace) => !existingNames.has(p.name.toLowerCase())
        );

        // Score against BOTH profiles, pick places where both score well
        const scoredUser = scorePlaces(raw, userProfile, state);
        const scoredFriend = scorePlaces(raw, friendProfile, state);

        const combined = scoredUser.map((su, i) => {
          const sf = scoredFriend[i];
          const uScore = su.breakdown.total;
          const fScore = sf.breakdown.total;
          // Weighted average favoring the higher scorer + overlap bonus when both score well
          const base = Math.max(uScore, fScore) * 0.7 + Math.min(uScore, fScore) * 0.3;
          const overlapBonus = Math.min(uScore, fScore) > 40 ? 15 : 5;
          const combinedFit = Math.min(Math.round(base + overlapBonus), 96);
          return {
            name: su.name,
            neighborhood: su.neighborhood,
            category: su.category,
            combinedFit,
            breakdown: su.breakdown,
          };
        });

        combined.sort((a, b) => b.combinedFit - a.combinedFit);
        return { key: cat.key, places: combined.slice(0, 3) };
      } catch {
        return { key: cat.key, places: [] };
      }
    });

    const settled = await Promise.allSettled(fetches);
    for (const r of settled) {
      if (r.status === "fulfilled") {
        catResults[r.value.key] = r.value.places;
      }
    }
    setResults(catResults);
    setLoading(false);
  }, [midLat, midLng, userProfile, friendProfile, state, existingNames]);

  useEffect(() => {
    fetchRecs();
  }, [fetchRecs]);

  return (
    <div className="mb-8">
      <h2
        className="text-xs font-semibold uppercase tracking-wider text-muted mb-1"
      >
        Go Together
      </h2>
      <p className="text-xs text-muted mb-4">
        Places you and {friendName} would both enjoy
      </p>

      {loading ? (
        <div className="flex items-center justify-center py-8 gap-2">
          <div className="w-4 h-4 border-2 border-muted border-t-foreground rounded-full animate-spin" />
          <span className="text-xs text-muted">Finding spots for you two...</span>
        </div>
      ) : (
        <div className="space-y-5">
          {GO_TOGETHER_CATEGORIES.map((cat) => {
            const places = results[cat.key] ?? [];
            if (places.length === 0) return null;
            return (
              <div key={cat.key}>
                <h3
                  className="text-sm font-bold mb-2"
                  style={{ fontFamily: "var(--font-syne)" }}
                >
                  {cat.label}
                </h3>
                <div className="space-y-2">
                  {places.map((place, i) => (
                    <div
                      key={`${cat.key}-${i}`}
                      className="bg-card-bg border border-border rounded-xl px-4 py-3 flex items-center gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {place.name}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {[
                            place.neighborhood,
                            place.category
                              ? place.category.charAt(0).toUpperCase() +
                                place.category.slice(1)
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" \u00B7 ")}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className="text-lg font-bold tabular-nums"
                          style={{ fontFamily: "var(--font-syne)" }}
                        >
                          {place.combinedFit}%
                        </p>
                        <p className="text-[10px] text-muted">pair fit</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  // Find the user by username
  const profileUser = useMemo(() => {
    if (!state) return null;
    return Object.values(state.users).find((u) => u.username === username) ?? null;
  }, [state, username]);

  const isFriend = useMemo(
    () => profileUser && "seeded" in profileUser && (profileUser as FriendProfile).seeded,
    [profileUser]
  );

  const isCurrentUser = useMemo(
    () => state && profileUser?.id === state.currentUserId,
    [state, profileUser]
  );

  // Profile user's ratings
  const profileRatings = useMemo(() => {
    if (!state || !profileUser) return [];
    return Object.values(state.ratings)
      .filter((r) => r.userId === profileUser.id)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state, profileUser]);

  // Current user's ratings (for taste match)
  const currentUserRatings = useMemo(() => {
    if (!state) return [];
    return Object.values(state.ratings)
      .filter((r) => r.userId === state.currentUserId)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state]);

  const displayScores = useMemo(
    () => computeDisplayScores(profileRatings),
    [profileRatings]
  );

  const archetype = useMemo(() => {
    if (!state || profileRatings.length === 0) return null;
    if (isFriend) return (profileUser as FriendProfile).archetype;
    return computeArchetype(profileRatings, state.places);
  }, [state, profileRatings, isFriend, profileUser]);

  const tasteMatch = useMemo(() => {
    if (!state || isCurrentUser || currentUserRatings.length === 0 || profileRatings.length === 0)
      return null;
    return computeTasteMatch(currentUserRatings, profileRatings);
  }, [state, isCurrentUser, currentUserRatings, profileRatings]);

  // Taste DNA stats
  const stats = useMemo(() => {
    if (!state || profileRatings.length === 0) return null;

    const labelCounts: Record<string, number> = {};
    profileRatings.forEach((r) =>
      r.details.labels.forEach((l) => {
        labelCounts[l] = (labelCounts[l] || 0) + 1;
      })
    );
    const topLabel = Object.entries(labelCounts).sort((a, b) => b[1] - a[1])[0];

    const neighborhoodCounts: Record<string, number> = {};
    profileRatings.forEach((r) => {
      const p = state.places[r.placeId];
      if (p?.neighborhood)
        neighborhoodCounts[p.neighborhood] =
          (neighborhoodCounts[p.neighborhood] || 0) + 1;
    });
    const topNeighborhood = Object.entries(neighborhoodCounts).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const likedCount = profileRatings.filter((r) => r.sentiment === "liked").length;

    const uniqueNeighborhoods = new Set(
      profileRatings.map((r) => state.places[r.placeId]?.neighborhood).filter(Boolean)
    ).size;

    return {
      topLabel: topLabel ? topLabel[0] : null,
      topNeighborhood: topNeighborhood ? topNeighborhood[0] : null,
      likedCount,
      likedPct: Math.round((likedCount / profileRatings.length) * 100),
      uniqueNeighborhoods,
    };
  }, [state, profileRatings]);

  /* Loading */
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

  /* Not found */
  if (!profileUser) {
    return (
      <>
        <Nav />
        <main className="flex-1 bg-background flex items-center justify-center">
          <div className="text-center px-6">
            <h1 className="text-2xl font-bold mb-2">@{username}</h1>
            <p className="text-muted text-sm">Profile not found.</p>
            <Link
              href="/friends"
              className="inline-block mt-4 text-sm font-medium text-social hover:underline"
            >
              Back to friends
            </Link>
          </div>
        </main>
      </>
    );
  }

  const meta = archetype
    ? ARCHETYPE_META[archetype] ?? { tagline: "Exploring the city, one place at a time.", color: "#5b21b6" }
    : { tagline: "Exploring the city, one place at a time.", color: "#5b21b6" };

  const top5 = profileRatings.slice(0, 5);

  return (
    <>
      <Nav />
      <main className="flex-1 bg-background overflow-y-auto">
        {/* Hero banner */}
        <div
          className="relative py-12 px-6"
          style={{ backgroundColor: meta.color }}
        >
          <div className="max-w-2xl mx-auto flex items-center gap-5">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl shrink-0 border-2 border-white/20"
              style={{ backgroundColor: profileUser.avatarColor }}
            >
              {profileUser.displayName[0]}
            </div>
            <div className="min-w-0">
              <h1
                className="text-2xl sm:text-3xl font-extrabold text-white leading-tight"
                style={{ fontFamily: "var(--font-syne)" }}
              >
                {profileUser.displayName}
              </h1>
              <p className="text-white/50 text-sm mt-0.5">
                @{profileUser.username} &middot; Singapore
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-6">
          {/* Archetype + taste match row */}
          <div className="flex flex-wrap items-start gap-4 mb-8">
            {archetype && (
              <div className="flex-1 min-w-[200px]">
                <p className="text-[10px] uppercase tracking-[0.15em] text-muted mb-1">
                  Archetype
                </p>
                <p
                  className="text-lg font-bold"
                  style={{ fontFamily: "var(--font-syne)" }}
                >
                  {archetype}
                </p>
                <p className="text-xs text-muted mt-1 max-w-sm leading-relaxed">
                  {meta.tagline}
                </p>
              </div>
            )}
            {tasteMatch !== null && (
              <div className="text-right shrink-0">
                <p className="text-[10px] uppercase tracking-[0.15em] text-muted mb-1">
                  Taste match
                </p>
                <p className="text-3xl font-bold text-social" style={{ fontFamily: "var(--font-syne)" }}>
                  {tasteMatch}%
                </p>
              </div>
            )}
          </div>

          {/* Quick stats */}
          {stats && (
            <div className="grid grid-cols-3 gap-3 mb-8">
              <div className="bg-card-bg border border-border rounded-xl px-4 py-3 text-center">
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-syne)" }}>
                  {profileRatings.length}
                </p>
                <p className="text-[10px] text-muted uppercase tracking-wider mt-0.5">
                  Places
                </p>
              </div>
              <div className="bg-card-bg border border-border rounded-xl px-4 py-3 text-center">
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-syne)" }}>
                  {stats.uniqueNeighborhoods}
                </p>
                <p className="text-[10px] text-muted uppercase tracking-wider mt-0.5">
                  Neighborhoods
                </p>
              </div>
              <div className="bg-card-bg border border-border rounded-xl px-4 py-3 text-center">
                <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-syne)" }}>
                  {stats.likedPct}%
                </p>
                <p className="text-[10px] text-muted uppercase tracking-wider mt-0.5">
                  Loved
                </p>
              </div>
            </div>
          )}

          {/* Top 5 */}
          {top5.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                Top {Math.min(top5.length, 5)} Places
              </h2>
              <div className="space-y-2">
                {top5.map((rating: UserPlaceRating) => {
                  const place: Place | undefined = state.places[rating.placeId];
                  const score = displayScores.get(rating.id);
                  return (
                    <div
                      key={rating.id}
                      className="flex items-center gap-3 bg-card-bg border border-border rounded-xl px-4 py-3"
                    >
                      <span className="text-lg font-bold text-muted w-6 text-right tabular-nums shrink-0">
                        {rating.rank}
                      </span>
                      <SentimentDot sentiment={rating.sentiment} />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">
                          {place?.name ?? "Unknown"}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {[place?.neighborhood, place?.category]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      {score != null && (
                        <span className="text-sm font-semibold tabular-nums text-muted w-10 text-right shrink-0">
                          {score.toFixed(1)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Taste DNA pills */}
          {stats && (
            <div className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                Taste DNA
              </h2>
              <div className="flex flex-wrap gap-2">
                {stats.topLabel && (
                  <span className="px-3 py-1.5 bg-card-bg border border-border rounded-full text-sm">
                    {stats.topLabel}
                  </span>
                )}
                {stats.topNeighborhood && (
                  <span className="px-3 py-1.5 bg-card-bg border border-border rounded-full text-sm">
                    {stats.topNeighborhood}
                  </span>
                )}
                {archetype && (
                  <span className="px-3 py-1.5 bg-card-bg border border-border rounded-full text-sm">
                    {archetype}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Go Together — friend profiles only */}
          {isFriend && !isCurrentUser && profileRatings.length > 0 && (
            <GoTogetherSection
              state={state}
              currentUserRatings={currentUserRatings}
              friendRatings={profileRatings}
              friendName={profileUser.displayName}
            />
          )}

          {/* Heatprint Map */}
          {profileRatings.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                {isCurrentUser ? "Your" : `${profileUser.displayName}'s`} Map
              </h2>
              <div className="rounded-2xl overflow-hidden h-[50vh] border border-border">
                <HeatprintMap
                  pins={profileRatings
                    .filter((r) => state.places[r.placeId])
                    .map((r) => ({ rating: r, place: state.places[r.placeId] }))}
                />
              </div>
            </div>
          )}

          {/* Full rankings (remaining places beyond top 5) */}
          {profileRatings.length > 5 && (
            <div className="mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                All Rankings
              </h2>
              <div className="space-y-1.5">
                {profileRatings.slice(5).map((rating: UserPlaceRating) => {
                  const place: Place | undefined = state.places[rating.placeId];
                  return (
                    <div
                      key={rating.id}
                      className="flex items-center gap-3 px-4 py-2"
                    >
                      <span className="text-sm font-bold text-muted w-6 text-right tabular-nums shrink-0">
                        {rating.rank}
                      </span>
                      <SentimentDot sentiment={rating.sentiment} />
                      <p className="text-sm truncate flex-1 min-w-0">
                        {place?.name ?? "Unknown"}
                      </p>
                      <p className="text-xs text-muted shrink-0">
                        {place?.neighborhood}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Back link */}
          <div className="pb-8 pt-4 border-t border-border">
            <Link
              href="/friends"
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              &larr; Back to friends
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
