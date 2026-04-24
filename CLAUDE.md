# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**PlacePrint** is a hackathon prototype: a social, map-based city taste ranking app ("Beli for places"). Users search for places in Singapore via GrabMaps, rate them through a Beli-like funnel, rank them via pairwise comparisons, and generate a shareable "Singapore Wrapped" showing their city taste profile and heat map.

Hackathon track: Discover the City (GrabMaps Hackathon April 2026). Target build time: ~7 hours.

## Stack

- **Next.js** with TypeScript (App Router)
- **Tailwind CSS**
- **MapLibre GL JS** with authenticated GrabMaps style endpoint
- **LocalStorage** for persistence (no database)
- Seeded friend profiles in local JSON for social demo
- Optional: `html-to-image` for Wrapped export

## Build & Run

```bash
npm install
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # ESLint
```

## Environment Variables

```bash
GRABMAPS_API_KEY=bm_your_key_here    # Server-side only, never expose to client
NEXT_PUBLIC_APP_NAME=PlacePrint
```

## GrabMaps API Integration

**Critical**: All GrabMaps API calls must go through Next.js server API routes to keep the API key off the client.

### Authentication

All GrabMaps endpoints use `Authorization: Bearer <API_KEY>` header. Do NOT use `?key=` query parameters.

### Server API Routes

| Route | Upstream | Purpose |
|-------|----------|---------|
| `GET /api/grab/style?theme=basic` | `GET https://maps.grab.com/api/style.json?theme=basic` | Map style JSON for MapLibre |
| `GET /api/grab/search?keyword=...&country=SGP&location=1.3521,103.8198&limit=10` | `GET https://maps.grab.com/api/v1/maps/poi/v1/search` | Place keyword search |
| `GET /api/grab/nearby?location=...&radius=1&limit=10&rankBy=distance` | `GET https://maps.grab.com/api/v1/maps/place/v2/nearby` | Nearby places (optional) |

### Map Initialization (client-side)

```ts
const style = await fetch("/api/grab/style?theme=basic").then(r => r.json());
new maplibregl.Map({
  container,
  style,                          // Pass fetched JSON object, not a URL
  center: [103.8198, 1.3521],     // MapLibre uses [lng, lat]
  zoom: 12,
});
```

### Key API Constraints

- Map center uses `[lng, lat]` order for MapLibre, but search `location` param uses `lat,lng` string
- Nearby radius is in **kilometres**, not meters
- Routing coordinates default to `lng,lat`; use `lat_first=true` for `lat,lng`
- Attribution must be visible: `Grab | OpenStreetMap contributors`
- Search response places are in `data.places` array; key fields: `poi_id`, `name`, `formatted_address`, `location.latitude`, `location.longitude`, `category`, `business_type`, `administrative_areas`

## Architecture

### Recommended File Structure

```
src/
  app/
    page.tsx                          # Home / map dashboard
    rankings/page.tsx
    wrapped/page.tsx
    friends/page.tsx
    u/[username]/page.tsx             # Public profile
    api/grab/style/route.ts           # Proxy for map style
    api/grab/search/route.ts          # Proxy for place search
    api/grab/nearby/route.ts          # Proxy for nearby (optional)
  components/
    map/                              # PlaceMap, PlaceMarker
    add-place/                        # AddPlaceModal, SearchStep, SentimentStep, DetailsStep, PairwiseStep, ResultStep
    rankings/                         # RankingList, RankingCard
    wrapped/                          # WrappedView, WrappedCard
    friends/                          # FriendCard
  lib/
    types.ts                          # All TypeScript types
    seed.ts                           # Seed data (14 places, 3 friends)
    storage.ts                        # LocalStorage persistence
    ranking.ts                        # Elo-style pairwise ranking algorithm
    matching.ts                       # Taste match score calculation
    archetypes.ts                     # Archetype selection logic
```

### Core Data Flow

1. All app state stored in LocalStorage under key `placeprint:v1`
2. State shape: `{ version, currentUserId, users, places, ratings, comparisons }`
3. Rankings use Elo-style scoring: liked=1500, fine=1200, disliked=900 initial scores
4. Pairwise comparisons update scores with k=32 using `1 / (1 + 10^((scoreB - scoreA) / 400))`

### Core User Flow (non-negotiable demo spine)

```
Map -> Add Place -> Sentiment -> Optional Details -> Pairwise Rank -> Updated Ranking -> Singapore Wrapped
```

### Sentiment-to-Color Mapping

- Liked: green
- Fine: amber
- Disliked: coral/red

## Seed Data

The demo starts with user "Will" (Hidden-Gem Maximalist archetype) having 14 pre-ranked Singapore places. Three seeded friends: Maya (Cafe Cartographer, 82% match), Jun (Hawker Loyalist, 68%), Priya (Viewpoint Collector, 74%).

Top rankings should place non-obvious choices above landmarks (e.g. Fort Canning Park #1, not Marina Bay Sands).

## Priority Order (if time-constrained)

1. Polished seeded home/map/ranking experience
2. Real GrabMaps map style and search integration
3. Complete add-place and pairwise ranking flow
4. Singapore Wrapped
5. Friend taste match
6. Share/export
7. Recommendations

## Design Direction

- Consumer-grade polish, not hackathon dashboard aesthetic
- Clean white/off-white shell, strong dark text, sentiment-driven accent colors
- Map should feel like the main canvas, not a thumbnail
- Wrapped should be the demo climax: visually strong enough to screenshot
- Voice: confident, short, taste-aware, lightly playful (see copy bank in PRD section 21)
