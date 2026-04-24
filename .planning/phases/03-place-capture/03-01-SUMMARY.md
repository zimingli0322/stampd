---
phase: 03-place-capture
plan: 01
subsystem: place-capture-ui
tags: [modal, search, grabmaps-api, debounce, accessibility]
dependency_graph:
  requires: [02-map-pins]
  provides: [add-place-modal, search-step]
  affects: [nav, place-capture-flow]
tech_stack:
  added: []
  patterns: [controlled-modal, debounced-search, step-wizard]
key_files:
  created:
    - src/components/add-place/AddPlaceModal.tsx
    - src/components/add-place/SearchStep.tsx
  modified:
    - src/components/Nav.tsx
decisions:
  - "Modal uses fixed z-[60] to stack above Nav (z-50)"
  - "Search debounce set to 300ms for responsive feel"
  - "Custom place fallback uses Singapore center coordinates (1.3521, 103.8198)"
  - "Close guard only triggers after step 0 (when user has selected a place)"
  - "Step progress shows 4 dots (Search/Sentiment/Details/Result)"
metrics:
  duration: "2m 8s"
  tasks: 3
  commits: 3
  files_created: 2
  files_modified: 1
  lines_added: 362
  completed: "2026-04-24"
---

# Phase 03 Plan 01: Add Place Modal & Search Summary

**Built the modal shell and search step for the Add Place flow with GrabMaps search integration and custom place fallback.**

## Overview

Implemented the foundation for place capture: a polished modal experience with real-time GrabMaps place search, debounced API calls, and a custom place fallback when no results match. The modal includes proper step orchestration, close guards, and accessibility features.

## What Was Built

### 1. AddPlaceModal Component (Task 1)
**File:** `src/components/add-place/AddPlaceModal.tsx`

Modal shell with step orchestration and state management:
- **Overlay**: Fixed fullscreen with `bg-black/50` backdrop, `z-[60]` stacking
- **Panel**: Centered, rounded, max-width 480px, max-height 90vh
- **Close button**: Top-right X with hover state
- **Step progress**: 4 dots showing Search → Sentiment → Details → Result
  - Active dot: `bg-foreground` with ring
  - Completed: `bg-foreground`
  - Future: `bg-border`
- **Close guard**: Confirms before closing if user is past step 0 (has selected a place)
- **Keyboard support**: Escape key closes modal with guard
- **Scroll lock**: Sets `overflow-hidden` on body when modal open
- **Accessibility**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`
- **State management**: Tracks `currentStep`, `selectedPlace`, `selectedSentiment`, `details`
- **Placeholder steps**: Steps 1-3 render placeholder text (will be filled in Plan 02)

**Lines:** 163

### 2. SearchStep Component (Task 2)
**File:** `src/components/add-place/SearchStep.tsx`

Search input with GrabMaps API integration:
- **Search input**: Autofocused, full-width, 44px height
- **Debounce**: 300ms delay after last keystroke before API call
- **Minimum query**: 2 characters required before triggering search
- **API integration**: `GET /api/grab/search?keyword={query}&country=SGP&location=1.3521,103.8198&limit=8`
- **Loading state**: 3 skeleton rows with `animate-pulse`
- **Results list**: Up to 6 visible results with scroll
  - Each result shows: name (font-medium) + category/neighborhood (text-muted)
  - Selected result: `border-2 border-foreground bg-black/5`
  - Hover: `hover:bg-black/5`
- **No results state**: "No exact match found" with "Add as custom place" link
- **Custom place creation**: Creates `SearchPlaceResult` with query as name, Singapore center coords, no `externalId`
- **Error state**: "Search is taking a moment. Try again." with Retry link
- **Empty state**: Hint text "Try a place name, neighborhood, or landmark"
- **Next button**: Disabled (`opacity-40`) when no result selected
- **Accessibility**: `role="combobox"`, `role="listbox"`, `aria-expanded`, `aria-selected`

**Lines:** 190

### 3. Nav Integration (Task 3)
**File:** `src/components/Nav.tsx` (modified)

Wired modal into Nav component:
- Added `useState` import
- Added `AddPlaceModal` import
- Added `modalOpen` state
- Added `onClick={() => setModalOpen(true)}` to "+ Add Place" button
- Rendered `<AddPlaceModal open={modalOpen} onClose={() => setModalOpen(false)} />` after header

**Lines changed:** +9 -1

## API Integration

### GrabMaps Search
- **Endpoint:** `/api/grab/search` (server-side proxy)
- **Parameters:** `keyword`, `country=SGP`, `location=1.3521,103.8198`, `limit=8`
- **Response:** `{ results: SearchPlaceResult[] }`
- **Debounce:** 300ms after last keystroke
- **Minimum query:** 2 characters

### Response Mapping
Each result from GrabMaps is mapped to:
```typescript
{
  externalId?: string;      // poi_id from GrabMaps
  name: string;
  formattedAddress?: string;
  lat: number;
  lng: number;
  category?: string;
  businessType?: string;
  neighborhood?: string;    // Extracted from administrative_areas
}
```

## User Flow

1. User clicks "+ Add Place" button in Nav
2. Modal opens with SearchStep (step 0)
3. Search input is autofocused
4. User types place name (min 2 chars)
5. After 300ms, API call fires
6. Loading skeletons appear briefly
7. Results populate with name + category/neighborhood
8. User clicks a result to select it
9. Result highlights with border, Next button enables
10. User clicks Next → advances to step 1 (placeholder in this plan)
11. OR: User clears search, gets "No exact match found", clicks "Add as custom place" → creates custom place with query name
12. OR: User clicks X or overlay → close guard appears (if past step 0) → confirms "Leave anyway?"

## Deviations from Plan

None - plan executed exactly as written.

## Patterns for Next Plans

### Step Orchestration Pattern
The modal uses a simple integer `currentStep` state (0-3) with conditional rendering:
```tsx
{currentStep === 0 && <SearchStep onNext={(place) => { setSelectedPlace(place); setCurrentStep(1); }} />}
{currentStep === 1 && <SentimentStep ... />}
{currentStep === 2 && <DetailsStep ... />}
{currentStep === 3 && <ResultStep ... />}
```

Each step receives an `onNext` callback that updates shared state and advances `currentStep`.

### Close Guard Pattern
Close requests check `currentStep > 0` to determine if confirmation is needed. If yes, shows inline confirmation overlay with "Stay" (primary) and "Leave" (text button). This prevents accidental data loss.

### Debounce Pattern
SearchStep uses `useEffect` with `setTimeout` and cleanup:
```tsx
useEffect(() => {
  if (query.length < 2) return;
  const timer = setTimeout(() => { /* API call */ }, 300);
  return () => clearTimeout(timer);
}, [query]);
```

### Custom Place Fallback
When search returns 0 results, user can click "Add as custom place" to create a place with:
- `name`: current search query
- `lat`/`lng`: Singapore center (1.3521, 103.8198)
- No `externalId` (indicates custom/user-created place)

This ensures users can always add a place even if GrabMaps doesn't have it.

## Next Steps (Plan 02)

Plan 02 will implement the remaining steps:
1. **SentimentStep**: 3 choice cards (Liked/Fine/Disliked) with auto-advance
2. **DetailsStep**: Labels, note, visit date, companions (all optional)
3. **ResultStep**: Rank announcement, place card, CTAs

The modal shell and search step are now complete and ready for the next steps to plug in.

## Self-Check: PASSED

**Created files verified:**
- ✅ `src/components/add-place/AddPlaceModal.tsx` exists
- ✅ `src/components/add-place/SearchStep.tsx` exists

**Modified files verified:**
- ✅ `src/components/Nav.tsx` contains `AddPlaceModal` import and usage

**Commits verified:**
- ✅ `f3518be`: AddPlaceModal shell
- ✅ `c21175d`: SearchStep component
- ✅ `0e4ed9e`: Nav integration

All files exist, commits are in history, functionality is wired correctly.
