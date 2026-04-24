"use client";

import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { loadState } from "@/lib/storage";
import type { AppState, FriendProfile } from "@/lib/types";

const SEEDED_MATCH_SCORES: Record<string, number> = {
  "friend-maya": 82,
  "friend-jun": 68,
  "friend-priya": 74,
};

export default function FriendsPage() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(loadState());
  }, []);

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

  const friends = Object.values(state.users).filter(
    (u): u is FriendProfile => "seeded" in u && u.seeded === true
  );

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
            {friends.map((friend) => {
              const matchScore = SEEDED_MATCH_SCORES[friend.id] ?? 0;
              return (
                <div
                  key={friend.id}
                  className="flex items-center gap-4 bg-card-bg border border-border rounded-xl px-4 py-4"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: friend.avatarColor }}
                  >
                    {friend.displayName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{friend.displayName}</p>
                    <p className="text-xs text-muted">{friend.archetype}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-social">
                      {matchScore}%
                    </p>
                    <p className="text-[10px] text-muted">taste match</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
