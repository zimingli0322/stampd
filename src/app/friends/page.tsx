"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import { computeTasteMatch } from "@/lib/matching";
import type { AppState, FriendProfile, UserPlaceRating } from "@/lib/types";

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
