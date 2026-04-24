"use client";

import Nav from "@/components/Nav";

export default function WrappedPage() {
  return (
    <>
      <Nav />
      <main className="flex-1 bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">✨</p>
          <h1 className="text-2xl font-bold mb-2">Singapore Wrapped</h1>
          <p className="text-muted text-sm max-w-xs mx-auto">
            Your taste archetype, top places, and city heatprint — coming in Phase 5.
          </p>
        </div>
      </main>
    </>
  );
}
