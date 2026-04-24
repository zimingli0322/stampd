# Roadmap: PlacePrint

## Overview

PlacePrint delivers a polished hackathon prototype in 6 phases following the priority spine: foundation, map, place capture, ranking, wrapped, social. Each phase delivers a complete, demo-able capability. The foundation and map phases establish the visual wow-factor first, then the add-place-and-rank loop builds the core interaction, wrapped generates the shareable output, and social adds demo-quality friend context. Every phase builds on the previous one so the demo script flows naturally: map -> add place -> rank -> wrapped.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & Data Layer** - Next.js scaffold, seed data, LocalStorage persistence, GrabMaps API proxy
- [x] **Phase 2: Map & Pins** - GrabMaps-rendered Singapore map with sentiment-colored pins and place card popups
- [x] **Phase 3: Place Capture** - Search places via GrabMaps, rate with sentiment, add optional details (completed 2026-04-24)
- [ ] **Phase 4: Ranking Engine** - Pairwise comparison flow with Elo scoring and ranked list view
- [ ] **Phase 5: Singapore Wrapped** - Taste archetype generation, top 5, taste stats, heatprint map
- [ ] **Phase 6: Social & Profiles** - Seeded friend list, friend profiles, shareable public profile route

## Phase Details

### Phase 1: Foundation & Data Layer
**Goal**: App skeleton exists with seed data loaded, LocalStorage persistence working, and GrabMaps API proxy routing requests securely
**Depends on**: Nothing (first phase)
**Requirements**: FNDN-01, FNDN-02, FNDN-03, FNDN-04
**Success Criteria** (what must be TRUE):
  1. Next.js app runs locally with Tailwind CSS configured and a visible home/shell page
  2. On first launch, 14 seeded places and 3 friend profiles load into LocalStorage under `placeprint:v1`
  3. Refreshing the browser preserves all data without loss
  4. `/api/grab/style` and `/api/grab/search` proxy routes return GrabMaps responses using server-side Bearer auth, never exposing the API key to the client
  5. When GrabMaps API is unreachable or returns an error, the user sees a meaningful error message instead of a blank screen or crash
**Plans**: 3 plans

Plans:
- [x] 01-01: Built outside GSD tracking
- [x] 01-02: Built outside GSD tracking
- [x] 01-03: Built outside GSD tracking

### Phase 2: Map & Pins
**Goal**: Users see a polished GrabMaps-rendered Singapore map with their visited places shown as sentiment-colored pins they can click for details
**Depends on**: Phase 1
**Requirements**: MAP-01, MAP-02, MAP-03, MAP-04, MAP-05
**Success Criteria** (what must be TRUE):
  1. Singapore map renders using GrabMaps style fetched through the server-side proxy (not a direct URL)
  2. All seeded places appear as map pins colored by sentiment (green for liked, amber for fine, coral for disliked)
  3. Clicking a pin opens a place card popup showing name, rank number, sentiment, labels, and note excerpt
  4. "Grab | OpenStreetMap contributors" attribution is visible on the map at all times
**Plans**: 3 plans
**UI hint**: yes

Plans:
- [x] 02-01: Built outside GSD tracking
- [x] 02-02: Built outside GSD tracking
- [x] 02-03: Built outside GSD tracking

### Phase 3: Place Capture
**Goal**: Users can search for a Singapore place using GrabMaps, rate it with a sentiment, optionally add rich details, and see it added to their collection
**Depends on**: Phase 2
**Requirements**: CAPT-01, CAPT-02, CAPT-03, CAPT-04, CAPT-05, CAPT-06
**Success Criteria** (what must be TRUE):
  1. User can type a place name and see search results from GrabMaps keyword search API
  2. When no search result matches, user can add a custom place with a name and coordinates
  3. After selecting a place, user chooses a sentiment (liked, fine, or disliked) before anything else
  4. User can optionally add companions, labels (across 4 categories: Good For, Vibe, Expressive, Activity), notes, favorite activity, visit date, and photos -- or skip all optional details
  5. Newly added place appears as a pin on the map and in the ranked list
**Plans**: 3 plans
**UI hint**: yes

Plans:
- [x] 03-01-PLAN.md — Modal shell + search step with GrabMaps integration and custom place fallback
- [x] 03-02-PLAN.md — Sentiment selection (auto-advance) + optional details (labels, note, date, companions)
- [x] 03-03-PLAN.md — Result display with rank + state persistence to LocalStorage

### Phase 4: Ranking Engine
**Goal**: Users rank new places through engaging pairwise comparisons and can view their full ranked list filtered by sentiment
**Depends on**: Phase 3
**Requirements**: RANK-01, RANK-02, RANK-03, RANK-04, RANK-05, RANK-06
**Success Criteria** (what must be TRUE):
  1. After adding a place, user is presented with pairwise "A vs B" comparisons against existing places
  2. Comparison candidates are selected intelligently (binary-search-like from sorted ranks, not random)
  3. User can skip any individual comparison or finish the ranking session early
  4. After comparisons complete, user sees a result card: "This is now your #N place in Singapore"
  5. User can view their full ranked list and filter it by sentiment (all, liked, fine, disliked)
**Plans**: TBD
**UI hint**: yes

Plans:
- [ ] 04-01: TBD
- [ ] 04-02: TBD
- [ ] 04-03: TBD

### Phase 5: Singapore Wrapped
**Goal**: Users generate a visually impressive Singapore Wrapped showing their taste archetype, top places, taste stats, and a heatprint map
**Depends on**: Phase 4
**Requirements**: WRAP-01, WRAP-02, WRAP-03, WRAP-04
**Success Criteria** (what must be TRUE):
  1. User can trigger Wrapped generation and sees a taste archetype (e.g., "Hidden-Gem Maximalist") computed from their place data via deterministic scoring
  2. Wrapped displays a top 5 ranked places card
  3. Wrapped displays a taste stats card showing most used label, favorite neighborhood, and top category
  4. Wrapped displays a heatprint map card visualizing visited place locations across Singapore
**Plans**: TBD
**UI hint**: yes

Plans:
- [ ] 05-01: TBD
- [ ] 05-02: TBD
- [ ] 05-03: TBD

### Phase 6: Social & Profiles
**Goal**: Users see seeded friend profiles with taste match scores and can share their own profile via a public URL
**Depends on**: Phase 5
**Requirements**: SOCL-01, SOCL-02, SOCL-03
**Success Criteria** (what must be TRUE):
  1. User sees a friend list showing 3 seeded profiles with name, archetype, and match percentage
  2. User can open a friend profile to see that friend's public rankings and archetype
  3. `/u/[username]` route renders a polished, shareable public profile page
**Plans**: TBD
**UI hint**: yes

Plans:
- [ ] 06-01: TBD
- [ ] 06-02: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Data Layer | 3/3 | Complete | 2026-04-24 |
| 2. Map & Pins | 3/3 | Complete | 2026-04-24 |
| 3. Place Capture | 3/3 | Complete    | 2026-04-24 |
| 4. Ranking Engine | 0/3 | Not started | - |
| 5. Singapore Wrapped | 0/3 | Not started | - |
| 6. Social & Profiles | 0/2 | Not started | - |
