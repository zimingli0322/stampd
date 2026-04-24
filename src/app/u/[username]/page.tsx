"use client";

import { use } from "react";
import Nav from "@/components/Nav";

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);

  return (
    <>
      <Nav />
      <main className="flex-1 bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">👤</p>
          <h1 className="text-2xl font-bold mb-2">@{username}</h1>
          <p className="text-muted text-sm max-w-xs mx-auto">
            Public profile — coming in Phase 6.
          </p>
        </div>
      </main>
    </>
  );
}
