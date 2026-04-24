# PlacePrint

## What This Is

PlacePrint is a social, map-based city taste ranking app for Singapore — "Beli for places." Users search for places they've visited using GrabMaps, rate them through a Beli-like funnel (sentiment → optional details → pairwise comparisons), build a ranked city taste profile, and generate a shareable "Singapore Wrapped" showing their taste archetype, top places, and city heatprint.

Built as a polished hackathon prototype for the GrabMaps hackathon (Discover the City track).

## Core Value

The complete add-place-and-rank loop must work end to end: search a place → rate it → rank it through pairwise comparisons → see it on the map and ranked list → generate a visually impressive Singapore Wrapped.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] GrabMaps-authenticated Singapore map rendering via MapLibre GL JS
- [ ] Place search using GrabMaps keyword search API (server-side proxy)
- [ ] Beli-like rating funnel: sentiment → optional details → pairwise ranking
- [ ] Elo-style pairwise comparison ranking algorithm (Bradley-Terry, k=32)
- [ ] Personal ranked list with sentiment filters
- [ ] Map pins colored by sentiment with place card popups
- [ ] Singapore Wrapped: archetype, top 5, heatprint map, taste stats
- [ ] Seed data: 14 Singapore places + 3 friend profiles for demo
- [ ] LocalStorage persistence under `placeprint:v1` key
- [ ] Server API routes to keep GrabMaps API key off the client
- [ ] Desktop-first polish (mobile usable but secondary)

### Out of Scope

- Real user authentication — hackathon prototype uses local identity
- Production database — LocalStorage is sufficient for demo
- Real-time social feeds — friend data is seeded JSON
- Image upload storage — photos are local preview/mock only
- Native mobile app — web only
- Route planning — this is not a routing demo
- Notifications / daily prompts — not relevant for hackathon
- OAuth / SSO — no auth needed

## Context

- **Hackathon**: GrabMaps hackathon, Discover the City track (secondary: Smarter Places)
- **Demo city**: Singapore only
- **Timeline**: ~5 hours, ruthless prioritization required
- **API key**: GrabMaps API key available (prefix `mcp_`), stored as `GRABMAPS_API_KEY` in `.env.local`
- **MCP server**: GrabMaps MCP at `https://maps.grab.com/api/v1/mcp` — provides `search_places`, `nearby_search`, `get_directions` tools for development validation
- **Prior art**: Beli (restaurant ranking app) — PlacePrint extends this concept to all place types
- **Demo persona**: "Will" with 14 seeded places, archetype "Hidden-Gem Maximalist"
- **Seeded friends**: Maya (Cafe Cartographer, 82% match), Jun (Hawker Loyalist, 68%), Priya (Viewpoint Collector, 74%)
- **Demo target**: 90-second script showing map → add place → rank → wrapped
- **PRD**: Full specification in `PLACEPRINT_PRD.md` (2070 lines, comprehensive reference)

## Constraints

- **Stack**: Next.js (App Router) + TypeScript + Tailwind CSS + MapLibre GL JS — decided, do not re-evaluate
- **API auth**: `Authorization: Bearer <API_KEY>` header, never `?key=` query param
- **Coordinate order**: MapLibre uses `[lng, lat]`, search `location` param uses `lat,lng` string
- **Timeline**: ~5 hours — must-haves first, should-haves only if time permits
- **Map attribution**: `Grab | OpenStreetMap contributors` must remain visible
- **Nearby radius**: kilometres, not meters (if nearby endpoint used)
- **Style loading**: Fetch style JSON server-side, pass object to MapLibre (not URL)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| MapLibre GL JS over GrabMaps builder library | Explicit, reliable, keeps API key server-side via style proxy | — Pending |
| LocalStorage over database | No hackathon time for DB setup; schema-versioned under `placeprint:v1` | — Pending |
| Seeded friend data over real social | Social demo without auth/backend complexity | — Pending |
| Must-haves only as primary target | 5-hour constraint demands ruthless prioritization | — Pending |
| Desktop-first layout | Hackathon judging happens on laptop/projector | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-24 after initialization*
