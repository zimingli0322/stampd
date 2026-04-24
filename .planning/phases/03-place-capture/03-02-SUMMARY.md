---
phase: 03-place-capture
plan: 02
subsystem: place-capture-ui
tags: [sentiment-selection, details-form, multi-select, auto-advance]
dependency_graph:
  requires: [03-01]
  provides: [sentiment-step, details-step]
  affects: [add-place-modal, place-capture-flow]
tech_stack:
  added: []
  patterns: [auto-advance-selection, multi-select-chips, single-select-chips, character-counter]
key_files:
  created:
    - src/components/add-place/SentimentStep.tsx
    - src/components/add-place/DetailsStep.tsx
  modified:
    - src/components/add-place/AddPlaceModal.tsx
decisions:
  - "Sentiment auto-advance delay set to 400ms for comfortable selection feedback"
  - "Labels use multi-select behavior (toggle on/off independently)"
  - "Companions use single-select behavior (selecting one deselects others)"
  - "Character counter turns red at 260 chars (20 chars before 280 limit)"
  - "Visit date defaults to today's date on mount"
  - "Skip button clears details object, Next button saves entered details"
metrics:
  duration: "2m 14s"
  tasks: 3
  commits: 3
  files_created: 2
  files_modified: 1
  lines_added: 325
  completed: "2026-04-24"
---

# Phase 03 Plan 02: Sentiment & Details Steps Summary

**Built the sentiment selection and optional details steps with Beli-like fast sentiment capture and rich detail enrichment.**

## Overview

Implemented the core rating and detail capture steps for the Add Place flow. Users now select sentiment via three choice cards that auto-advance after 400ms, then optionally add labels, notes, visit date, and companions before proceeding to the result step.

## What Was Built

### 1. SentimentStep Component (Task 1)
**File:** `src/components/add-place/SentimentStep.tsx`

Fast sentiment selection with auto-advance pattern:
- **Heading**: "How was it?" centered above place name
- **Subheading**: Place name from search step, centered, truncated
- **Three sentiment cards**: Vertically stacked with 12px gap
  - Liked it: 👍 emoji, "Would go back" sub-label, green (#22c55e)
  - It was fine: 👌 emoji, "No strong feelings" sub-label, amber (#f59e0b)
  - Did not like it: 👎 emoji, "Would skip next time" sub-label, coral (#f87171)
- **Hover state**: Border changes to sentiment color
- **Selection state**: Border colored, background tinted (color/10 opacity)
- **Auto-advance**: 400ms setTimeout after selection, advances to step 2
- **Scale animation**: Selected card scales to 0.98 during delay
- **No explicit Next button**: Selection IS the action

**Lines:** 118

**Pattern:** Beli-like instant feedback with brief confirmation before advancing. The 400ms delay gives users visual confirmation without feeling sluggish.

### 2. DetailsStep Component (Task 2)
**File:** `src/components/add-place/DetailsStep.tsx`

Optional detail enrichment with skip/next flow:
- **Heading**: "Add the details that make it yours."
- **Subheading**: "All optional. Skip if you want."
- **Labels section**: 4 categories from LABEL_CATEGORIES
  - Good For: 6 chips (Date spot, Solo wander, Friends, Family, Work session, First-time visitor)
  - Vibe: 6 chips (Cozy, Chaotic, Calm, Luxe, Weirdly charming, Iconic)
  - Expressive: 8 chips (Hidden gem, Tourist classic, Local favorite, Screenshot-worthy, Once was enough, Surprisingly elite, Main character walk, Worth the queue)
  - Activity: 7 chips (Eat, Walk, Take photos, Learn, Long hang, Quick stop, Late night)
  - **Multi-select behavior**: Click toggles chip in/out of labels array
  - **Chip styling**: Unselected outlined, selected filled (bg-foreground text-background)
  - **Accessibility**: aria-pressed attribute for screen readers
- **Note section**:
  - Textarea with "What made it memorable?" placeholder
  - 280 character maxLength
  - Character counter: "{count}/280"
  - Counter turns red (text-[#f87171]) at 260+ characters
  - Min-height 80px, rounded-xl border
- **Visit date section**:
  - "When did you go?" label
  - type="date" input
  - Defaults to today's ISO date (new Date().toISOString().split('T')[0])
- **Companions section**:
  - "Who were you with?" label
  - 5 chips: Solo, Partner, Friends, Family, Coworkers
  - **Single-select behavior**: Clicking one deselects others
  - Same chip styling as labels
- **Footer buttons**:
  - Skip: Calls onSkip(), advances without saving details
  - Next: Calls onNext() with collected details, advances to step 3
  - Side-by-side layout, flex-1 width each

**Lines:** 184

**Pattern:** All fields optional, skip-friendly. Multi-select for labels (taste markers), single-select for companions (context). Character counter provides gentle feedback before hitting hard limit.

### 3. AddPlaceModal Integration (Task 3)
**File:** `src/components/add-place/AddPlaceModal.tsx` (modified)

Wired new steps into modal orchestration:
- **Imports**: Added SentimentStep and DetailsStep
- **Step 1 rendering** (currentStep === 1):
  - Renders SentimentStep with selectedPlace.name
  - onSelect callback saves sentiment to state
  - setTimeout advances to step 2 after 400ms (matches internal animation)
- **Step 2 rendering** (currentStep === 2):
  - Renders DetailsStep with initialDetails
  - onNext callback saves details and advances to step 3
  - onSkip callback clears details ({}) and advances to step 3
- **Step progress dots**: Already correctly showing completed/active/future states from Plan 01

**Lines changed:** +23 -7

## Data Flow

### Sentiment Selection Flow
1. User clicks sentiment card in SentimentStep
2. Component sets internal `selected` state
3. Component applies visual feedback (border color, background tint, scale)
4. After 400ms, component calls `onSelect(sentiment)`
5. AddPlaceModal receives callback, saves to `selectedSentiment` state
6. AddPlaceModal advances to step 2 (DetailsStep)

### Details Capture Flow
1. User enters optional details (labels, note, date, companions)
2. User clicks "Next" or "Skip"
3. If Next: DetailsStep calls `onNext({ labels, note, visitDate, companions })`
4. If Skip: DetailsStep calls `onSkip()` (AddPlaceModal sets details to {})
5. AddPlaceModal saves to `details` state
6. AddPlaceModal advances to step 3 (ResultStep placeholder)

### State Structure
After completing steps 1 and 2, AddPlaceModal holds:
```typescript
{
  selectedPlace: SearchPlaceResult,      // From step 0
  selectedSentiment: Sentiment,          // From step 1
  details: Partial<VisitDetails> {       // From step 2
    labels: string[],                    // Multi-select chips
    note?: string,                       // Optional note text
    visitDate: string,                   // ISO date
    companions: string[],                // Single-select -> array of 0 or 1
    customLabels: [],                    // Not used yet
    photos: [],                          // Not used yet
  }
}
```

## User Experience

### Sentiment Step Flow
1. User sees "How was it?" with place name
2. Three cards appear with emoji, label, and sub-label
3. User hovers: border changes to sentiment color
4. User clicks: card highlights with colored border and tint
5. Card scales to 0.98 (brief visual feedback)
6. After 400ms, modal advances to details step
7. **No Next button needed** — selection is commit

### Details Step Flow
1. User sees "Add the details that make it yours." with "All optional" hint
2. User browses 4 label categories (27 total chips)
3. User clicks chips to toggle selections (multi-select)
4. User types optional note (character counter updates live)
5. User picks visit date (defaults to today)
6. User clicks companion chip (single-select)
7. User clicks "Next" to save details OR "Skip" to skip all
8. Modal advances to step 3

## Deviations from Plan

None - plan executed exactly as written.

## Patterns for Next Plans

### Auto-Advance Pattern
SentimentStep demonstrates the "selection as action" pattern:
- Click sets state
- Visual feedback applied immediately
- Brief delay (400ms) for user to see selection
- Auto-advance without explicit button

This pattern can be reused in pairwise comparison step (Phase 4).

### Multi-Select vs Single-Select Chip Pattern
**Multi-select (labels):**
```tsx
const toggleLabel = (label: string) => {
  setLabels((prev) =>
    prev.includes(label)
      ? prev.filter((l) => l !== label)
      : [...prev, label]
  );
};
```

**Single-select (companions):**
```tsx
onClick={() => setCompanion(isSelected ? null : option)}
```

### Character Counter Pattern
```tsx
const characterCount = note.length;
const isNearLimit = characterCount >= 260;

<div className={`text-xs ${isNearLimit ? "text-[#f87171]" : "text-muted"}`}>
  {characterCount}/280
</div>
```

Turns red at 260 to give users 20-char warning before hard limit.

### Skip vs Next Pattern
Both buttons advance to next step, but Skip clears entered data:
```tsx
onSkip={() => {
  setDetails({});  // Clear all details
  setCurrentStep(3);
}}

onNext={(newDetails) => {
  setDetails(newDetails);  // Save entered details
  setCurrentStep(3);
}}
```

This respects user intent: "I don't want to add details" vs "I want to save these details."

## Next Steps (Plan 03)

Plan 03 will implement the final step in the capture flow:
1. **ResultStep**: Show rank announcement, place card preview, CTAs
2. **Persistence**: Save Place and UserPlaceRating to LocalStorage
3. **Ranking logic**: Calculate rank from sentiment score (1500/1200/900)
4. **Navigation**: Wire "View rankings", "See on map", "Add another" buttons

After Plan 03, the complete add-place flow will be functional: search → sentiment → details → result → saved to state.

## Known Stubs

None - all components are fully functional with real state management.

## Self-Check: PASSED

**Created files verified:**
- ✅ `src/components/add-place/SentimentStep.tsx` exists (118 lines)
- ✅ `src/components/add-place/DetailsStep.tsx` exists (184 lines)

**Modified files verified:**
- ✅ `src/components/add-place/AddPlaceModal.tsx` contains SentimentStep import and usage
- ✅ `src/components/add-place/AddPlaceModal.tsx` contains DetailsStep import and usage

**Commits verified:**
- ✅ `f4102eb`: SentimentStep with auto-advance
- ✅ `1ee017f`: DetailsStep with labels, note, date, companions
- ✅ `8933a80`: Modal integration

**Functionality verified:**
- ✅ Automated check passed: "PASS: Sentiment and Details steps integrated"
- ✅ All acceptance criteria met for all 3 tasks
- ✅ No TypeScript errors (components use proper types from lib/types.ts)

All files exist, commits are in history, integration is complete.
