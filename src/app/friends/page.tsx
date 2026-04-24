"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeTasteMatch } from "@/lib/matching";
import type { AppState, FriendProfile, UserPlaceRating, Sentiment } from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";

type FeedItem = {
  friend: FriendProfile;
  rating: UserPlaceRating;
  placeName: string;
  neighborhood?: string;
  timeAgo: string;
};

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function generateTimeAgo(ratingId: string, index: number): string {
  const h = hashCode(ratingId);
  const bucket = (h + index) % 12;
  if (bucket < 2) return `${bucket + 1}h ago`;
  if (bucket < 4) return `${bucket + 3}h ago`;
  if (bucket === 4) return "Yesterday";
  if (bucket < 7) return `${bucket - 3}d ago`;
  if (bucket < 9) return `${bucket - 4}d ago`;
  return `${bucket - 3}d ago`;
}

function sentimentVerb(s: Sentiment): string {
  return s === "liked" ? "loved" : s === "fine" ? "visited" : "wasn't into";
}

function FriendFeed({ state, friends }: { state: AppState; friends: FriendProfile[] }) {
  const feedItems = useMemo(() => {
    const items: FeedItem[] = [];
    friends.forEach((friend) => {
      const ratings = Object.values(state.ratings)
        .filter((r) => r.userId === friend.id)
        .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
      // Pick top-ranked and some mid-ranked for variety
      const picks = [
        ...ratings.slice(0, 3),
        ...ratings.filter((_, i) => i >= 3 && i % 7 === 0).slice(0, 2),
      ];
      picks.forEach((rating, i) => {
        const place = state.places[rating.placeId];
        if (!place) return;
        items.push({
          friend,
          rating,
          placeName: place.name,
          neighborhood: place.neighborhood,
          timeAgo: generateTimeAgo(rating.id, i),
        });
      });
    });
    // Sort by timeAgo bucket (shorter = more recent)
    return items.sort((a, b) => {
      const aH = parseInt(a.timeAgo) || 99;
      const bH = parseInt(b.timeAgo) || 99;
      return aH - bH;
    }).slice(0, 12);
  }, [state, friends]);

  if (feedItems.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-border">
      <h2 className="text-sm font-bold mb-1">Recent Activity</h2>
      <p className="text-xs text-muted mb-4">What your friends have been ranking</p>
      <div className="space-y-1">
        {feedItems.map((item, i) => (
          <Link
            key={`${item.rating.id}-${i}`}
            href={`/u/${item.friend.username}`}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-black/[0.03] transition-colors group"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
              style={{ backgroundColor: item.friend.avatarColor }}
            >
              {item.friend.displayName[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm truncate">
                <span className="font-medium">{item.friend.displayName}</span>
                {" "}
                <span className="text-muted">{sentimentVerb(item.rating.sentiment)}</span>
                {" "}
                <span className="font-medium">{item.placeName}</span>
              </p>
              <p className="text-[11px] text-muted truncate">
                {item.neighborhood ? `${item.neighborhood} · ` : ""}Ranked #{item.rating.rank}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: SENTIMENT_COLORS[item.rating.sentiment] }}
              />
              <span className="text-[11px] text-muted tabular-nums">{item.timeAgo}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function FriendsPage() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  const friends = useMemo(() => {
    if (!state) return [];
    return Object.values(state.users).filter(
      (u): u is FriendProfile => "seeded" in u && u.seeded === true
    );
  }, [state]);

  const userRatings = useMemo(() => {
    if (!state) return [];
    return Object.values(state.ratings)
      .filter((r) => r.userId === state.currentUserId)
      .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [state]);

  const matchScores = useMemo(() => {
    if (!state || userRatings.length === 0) return new Map<string, number>();
    const scores = new Map<string, number>();
    for (const friend of friends) {
      const friendRats = Object.values(state.ratings)
        .filter((r) => r.userId === friend.id)
        .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
      scores.set(friend.id, computeTasteMatch(userRatings, friendRats));
    }
    return scores;
  }, [state, friends, userRatings]);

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

  const currentUser = state.users[state.currentUserId];

  return (
    <>
      <Nav />
      <main className="flex-1 bg-background">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-1">Friends</h1>
          <p className="text-sm text-muted mb-6">
            See how your taste compares
          </p>

          <div className="space-y-3">
            {friends
              .sort(
                (a, b) =>
                  (matchScores.get(b.id) ?? 0) - (matchScores.get(a.id) ?? 0)
              )
              .map((friend) => {
                const matchScore = matchScores.get(friend.id) ?? 0;
                const friendRatings = Object.values(state.ratings).filter(
                  (r) => r.userId === friend.id
                );
                return (
                  <Link
                    key={friend.id}
                    href={`/u/${friend.username}`}
                    className="flex items-center gap-4 bg-card-bg border border-border rounded-xl px-4 py-4 hover:border-foreground/20 transition-colors group"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                      style={{ backgroundColor: friend.avatarColor }}
                    >
                      {friend.displayName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium group-hover:text-foreground transition-colors">
                        {friend.displayName}
                      </p>
                      <p className="text-xs text-muted">
                        {friend.archetype} &middot; {friendRatings.length}{" "}
                        places
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-social">
                        {matchScore}%
                      </p>
                      <p className="text-[10px] text-muted">taste match</p>
                    </div>
                    <svg
                      className="w-4 h-4 text-muted group-hover:text-foreground transition-colors shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </Link>
                );
              })}
          </div>

          {/* Friend activity feed */}
          <FriendFeed state={state} friends={friends} />

          {/* Your profile link */}
          <div className="mt-8 pt-6 border-t border-border">
            <Link
              href={`/u/${currentUser?.username ?? "will"}`}
              className="flex items-center gap-4 bg-card-bg border border-border rounded-xl px-4 py-4 hover:border-foreground/20 transition-colors group"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{
                  backgroundColor: currentUser?.avatarColor ?? "#6366f1",
                }}
              >
                {currentUser?.displayName?.[0] ?? "W"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium group-hover:text-foreground transition-colors">
                  Your Profile
                </p>
                <p className="text-xs text-muted">
                  See how others see your taste
                </p>
              </div>
              <svg
                className="w-4 h-4 text-muted group-hover:text-foreground transition-colors shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
