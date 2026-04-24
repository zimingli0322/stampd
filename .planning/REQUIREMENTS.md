# Requirements: PlacePrint

**Defined:** 2026-04-24
**Core Value:** The complete add-place-and-rank loop must work end to end -- search -> rate -> rank -> see on map/list -> generate Singapore Wrapped.

## v1 Requirements

Requirements for hackathon prototype. Each maps to roadmap phases.

### Map & GrabMaps

- [ ] **MAP-01**: User sees Singapore map rendered with GrabMaps-authenticated style via MapLibre GL JS
- [ ] **MAP-02**: User sees sentiment-colored pins (green=liked, amber=fine, coral=disliked) at visited place coordinates
- [ ] **MAP-03**: User can click a pin to see place card with name, rank, sentiment, labels, and note excerpt
- [ ] **MAP-04**: Map displays visible Grab | OpenStreetMap contributors attribution
- [ ] **MAP-05**: API key stays server-side via `/api/grab/style` proxy route

### Place Capture

- [x] **CAPT-01**: User can search for Singapore places via GrabMaps keyword search API
- [x] **CAPT-02**: User can add a custom place when no search result matches
- [x] **CAPT-03
**: User rates place with initial sentiment: liked, fine, or disliked
- [x] **CAPT-04
**: User can optionally add companions, labels, notes, favorite activity, visit date, and photos
- [x] **CAPT-05
**: User can select from 4 label categories: Good For, Vibe, Expressive, Activity
- [x] **CAPT-06
**: User can skip optional details without blocking the flow

### Ranking

- [ ] **RANK-01**: User ranks new place through pairwise comparisons against existing places
- [ ] **RANK-02**: Elo-style score updates using Bradley-Terry approximation (k=32)
- [ ] **RANK-03**: Smart comparison candidate selection (binary-search-like from sorted ranks)
- [ ] **RANK-04**: User can skip individual comparisons or finish early
- [ ] **RANK-05**: User sees final rank result ("This is now your #N place in Singapore")
- [ ] **RANK-06**: User can view full ranked list with sentiment filters (all/liked/fine/disliked)

### Wrapped

- [ ] **WRAP-01**: User generates Singapore Wrapped with taste archetype via deterministic scoring
- [ ] **WRAP-02**: Wrapped includes top 5 ranked places card
- [ ] **WRAP-03**: Wrapped includes taste stats card (most used label, favorite neighborhood, top category)
- [ ] **WRAP-04**: Wrapped includes heatprint map card with visited place visualization

### Social (Demo-Quality, Seeded Data)

- [ ] **SOCL-01**: User sees friend list with 3 seeded profiles showing name, archetype, and match score
- [ ] **SOCL-02**: User can open a friend profile showing their public rankings and archetype
- [ ] **SOCL-03**: Public profile route `/u/[username]` displays polished shareable profile

### Foundation

- [ ] **FNDN-01**: Seed data loads on first launch (14 places + 3 friends + demo user)
- [ ] **FNDN-02**: All state persists in LocalStorage under `placeprint:v1` key
- [ ] **FNDN-03**: Server API routes proxy GrabMaps calls with Bearer auth
- [ ] **FNDN-04**: App handles GrabMaps API errors gracefully with user-facing messages

## v2 Requirements

Deferred to post-hackathon. Tracked but not in current roadmap.

### Map Enhancements

- **MAPX-01**: Standalone heatprint/heatmap layer on main map view
- **MAPX-02**: Trip replay animation (visited pins by date)

### Wrapped Enhancements

- **WRAPX-01**: Friend taste match card inside Wrapped
- **WRAPX-02**: Cover card with dynamic copy
- **WRAPX-03**: Share/export Wrapped to PNG via html-to-image
- **WRAPX-04**: Motion/animation on Wrapped cards (pins pulse, cards slide)

### Social Enhancements

- **SOCLX-01**: Live taste match score computation (weighted formula)
- **SOCLX-02**: "Places they loved that you missed" comparison view

### Discovery

- **DISC-01**: "Places you might like next" recommendations via GrabMaps nearby
- **DISC-02**: Category-specific rankings (best parks, best views, etc.)
- **DISC-03**: Route-like memory trail connecting visits chronologically

## Out of Scope

| Feature | Reason |
|---------|--------|
| Real user authentication | Hackathon prototype uses local identity |
| Production database | LocalStorage sufficient for demo |
| Real-time social feeds | Friend data is seeded JSON |
| Image upload storage | Photos are local preview/mock only |
| Native mobile app | Web only |
| Route planning | Not a routing demo |
| Notifications / daily prompts | Not relevant for hackathon |
| OAuth / SSO | No auth needed |
| Nearby search endpoint | Not needed for v1 must-haves |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FNDN-01 | Phase 1 | Pending |
| FNDN-02 | Phase 1 | Pending |
| FNDN-03 | Phase 1 | Pending |
| FNDN-04 | Phase 1 | Pending |
| MAP-01 | Phase 2 | Pending |
| MAP-02 | Phase 2 | Pending |
| MAP-03 | Phase 2 | Pending |
| MAP-04 | Phase 2 | Pending |
| MAP-05 | Phase 2 | Pending |
| CAPT-01 | Phase 3 | Complete |
| CAPT-02 | Phase 3 | Complete |
| CAPT-03 | Phase 3 | Complete |
| CAPT-04 | Phase 3 | Complete |
| CAPT-05 | Phase 3 | Complete |
| CAPT-06 | Phase 3 | Complete |
| RANK-01 | Phase 4 | Pending |
| RANK-02 | Phase 4 | Pending |
| RANK-03 | Phase 4 | Pending |
| RANK-04 | Phase 4 | Pending |
| RANK-05 | Phase 4 | Pending |
| RANK-06 | Phase 4 | Pending |
| WRAP-01 | Phase 5 | Pending |
| WRAP-02 | Phase 5 | Pending |
| WRAP-03 | Phase 5 | Pending |
| WRAP-04 | Phase 5 | Pending |
| SOCL-01 | Phase 6 | Pending |
| SOCL-02 | Phase 6 | Pending |
| SOCL-03 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 28 total
- Mapped to phases: 28
- Unmapped: 0

---
*Requirements defined: 2026-04-24*
*Last updated: 2026-04-24 after roadmap creation*
