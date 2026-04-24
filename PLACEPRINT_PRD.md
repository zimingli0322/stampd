# Product Requirements Document: PlacePrint

Working title: PlacePrint
Pitch: Beli for places. Beli ranks restaurants; PlacePrint maps your relationship with an entire city.
Hackathon track: Discover the City, with a secondary Smarter Places angle
Demo city: Singapore
Target build: Polished hackathon prototype in roughly 7 hours
Primary evaluator: GrabMaps hackathon judges
Implementation reader: Claude

---

## 0. Executive Build Brief For Claude

Build a polished web app called PlacePrint: a social, map-based taste ranking app where explorers search for places they have visited in Singapore, quickly rate them through a Beli-like funnel, rank them through pairwise comparisons, and generate an Instagrammable "Singapore Wrapped" showing their city taste profile and heat map.

This app is not a route planner and not a delivery optimization demo. The hackathon organizers specifically asked for unique, whimsical ideas beyond routing and dispatch. The product should feel like Beli expanded from restaurants to literally everywhere in a city: parks, malls, cafes, museums, viewpoints, neighborhoods, nightlife, transit hubs, streets, attractions, and odd personal favorites.

The MVP should prioritize these four flows:

1. Add a visited place through manual search using GrabMaps Places search.
2. Rate the place with a Beli-like flow:
   - Initial sentiment: "Liked it", "It was fine", "Did not like it".
   - Optional details: who you went with, labels, notes, favorite activity, photos, visit date.
   - Pairwise comparison ranking: "Would you rank this above [existing place]?" repeated against selected prior places.
3. Show the user's ranked city profile:
   - Personal ranked list.
   - Map pins / heat map based on visited places and ratings.
   - Taste labels and city personality.
4. Generate a highly polished "Singapore Wrapped":
   - Shareable visual cards.
   - City heat map.
   - Top places.
   - Taste archetype.
   - Friend taste match / public profile tease if time permits.

The map should visibly use GrabMaps. Respect the documented API constraints:

- Use `Authorization: Bearer <API_KEY>` for protected GrabMaps calls.
- For MapLibre style, fetch `https://maps.grab.com/api/style.json` with Bearer auth, parse JSON, and pass the object to MapLibre.
- Do not rely on undocumented `?key=` query parameters.
- Keep attribution visible: `Grab | OpenStreetMap contributors`.
- Nearby radius is in kilometres if used.
- Direction coordinates default to `lng,lat` if routing is used, but routing is not core to this product.

Selected stack for the hackathon prototype:

- Next.js with TypeScript for fast frontend plus server routes that keep the GrabMaps API key off the client.
- Tailwind CSS for fast polish.
- MapLibre GL JS plus the authenticated GrabMaps style endpoint. This is the default implementation path because it is explicit, reliable, and keeps API key handling server-side.
- LocalStorage or IndexedDB for persistence. Do not spend hackathon time wiring a real database unless everything else is done.
- Seeded friend profiles in local JSON for social demo moments.
- Optional export/share feature using `html-to-image` or a CSS-only share preview. Export is nice; the visual share screen itself is mandatory.

Claude should not spend time re-deciding the architecture unless the project already has a different working stack. Build this as a local Next.js prototype with server API routes, local persistence, seeded social data, and a visually polished client UI. Use the GrabMaps builder library only if it is already available and faster than the MapLibre style route; otherwise continue with MapLibre.

Success means a judge can watch a 90-second demo and understand:

- This is "Beli for places."
- It uses GrabMaps search and map rendering in a meaningful way.
- It turns ordinary place visits into a personal, visual city taste identity.
- The Singapore Wrapped is memorable enough to screenshot.

---

## 1. Product Vision

### 1.1 Problem

City exploration is fragmented. People visit dozens of places during a trip or while exploring their own city, but the memory of those places gets scattered across camera rolls, chat threads, notes apps, Google Maps saved lists, Instagram stories, and vague recollections.

Existing map apps answer "where is this?" and "how do I get there?" Existing review apps answer "is this place popular?" Food ranking apps like Beli answer "what restaurants do I personally love?" But there is no lightweight, map-native way to answer:

- What kind of city explorer am I?
- Which places in Singapore did I actually love?
- How does my taste compare to my friends?
- What does my trip look like as a ranked, shareable map?
- How do I remember everywhere I went without writing a travel journal?

### 1.2 Opportunity

GrabMaps can be more than infrastructure for movement. It can power discovery, memory, identity, and social taste. PlacePrint uses GrabMaps search and map surfaces to turn places into a personal taste graph.

The app's core bet:

> People do not just want lists of places. They want their city experiences to say something about them.

### 1.3 Product Promise

PlacePrint helps tourists and locals remember everywhere they went, build a ranked city taste profile, and showcase that taste to friends through a polished, shareable map artifact.

### 1.4 Product Personality

The app should feel like Beli:

- Tasteful, confident, social, and lightly playful.
- Fast capture, not heavy journaling.
- Ranking-forward, not review-forward.
- Premium and polished, not silly.
- A little whimsical in labels and personality summaries, but not game-like.

Avoid making the app feel like:

- A generic travel itinerary planner.
- A dispatch / routing demo.
- Yelp with a map.
- A scrapbook app with too much writing.
- A heavy social network that requires real auth and feeds to be valuable.

---

## 2. Target Users

### 2.1 Primary User: City Explorer

Includes tourists and locals who actively explore a city and want to build a sense of taste around everywhere they go.

Characteristics:

- Visits many places across a city.
- Likes sharing recommendations with friends.
- Cares about taste, not just utility.
- Wants to remember places without writing long reviews.
- May be traveling for 2-5 days or exploring their own city on weekends.
- Understands Beli-like ranking behavior.

User motivations:

- "I want to remember everywhere I went."
- "I want a ranked list of my favorite places."
- "I want my friends to see my taste."
- "I want my Singapore trip to have a Wrapped."
- "I want my map to feel like me."

### 2.2 Secondary User: Friend / Viewer

Someone who receives or views a public PlacePrint profile or Wrapped.

User motivations:

- "Where did my friend go in Singapore?"
- "What places did they actually love?"
- "How similar is our taste?"
- "What should I save for my own trip?"

### 2.3 Demo Persona

Use a seeded demo persona for the hackathon:

Name: Will
City: Singapore
Archetype: Hidden-Gem Maximalist
Places visited: 14-22 seeded places across cafes, parks, museums, malls, hawker centres, viewpoints, neighborhoods, hotels, and transit/streets.

The demo should start with this persona already having enough data to make Wrapped impressive, then add one new place live to demonstrate the capture and ranking loop.

---

## 3. Positioning

### 3.1 One-Sentence Pitch

Beli ranks restaurants; PlacePrint maps your relationship with an entire city.

### 3.2 Short Demo Pitch

PlacePrint is a social city taste app where travelers and locals rank every place they visit, from hawker centres to parks to weird corners they love, then turn those visits into a shareable Singapore Wrapped and map-based taste profile.

### 3.3 Track Fit

Primary track: Discover the City

- Maps become discovery engines through personal and friend taste.
- Users uncover places through ranked, lived experience rather than generic popularity.
- The shareable map invites others to explore the city through someone's taste.

Secondary track: Smarter Places

- Places gain identity through user sentiment, labels, notes, activity, and ranking.
- The app creates richer place context beyond raw POI metadata.
- Friend taste match and public rankings make places socially meaningful.

### 3.4 Why This Is Not Just Routing

Routing can be a supporting utility later, but the product is about place identity, memory, and taste. The core innovation is the transformation of visited POIs into a ranked personal city graph and shareable Wrapped artifact.

---

## 4. Hackathon Judging Strategy

### 4.1 Technical Merit

Show technical substance through:

- GrabMaps Places search integration.
- Authenticated map style loading with server-side API key handling.
- MapLibre or GrabMaps rendered map with attribution.
- Robust local data model for visits, places, rankings, comparisons, labels, and friends.
- Pairwise comparison ranking algorithm inspired by Bradley-Terry / Elo.
- Responsive multi-screen UX.
- Optional image export for Wrapped share card.

Technical decisions should be visible but not overcomplicated. Judges should see that the app uses GrabMaps meaningfully, not just as a background image.

### 4.2 Polish

Polish matters heavily. Prioritize:

- Smooth add-place modal.
- Crisp map pins with sentiment/rank colors.
- Beautiful ranking list.
- Strong empty and loading states.
- Cohesive typography and spacing.
- A Singapore Wrapped that feels designed for sharing.
- Fast demo path with seeded data.

The UI should avoid looking like a generic hackathon dashboard. It should feel consumer-grade.

### 4.3 Execution

The vision must be delivered end to end:

- A user can search for a place.
- A user can rate it.
- A user can answer optional details or skip.
- A user can rank it through pairwise prompts.
- The place appears on the map and ranked list.
- The Wrapped updates or at least includes the ranked dataset.

If time is short, do fewer screens but make the full core loop work.

### 4.4 Wow Factor

The "wow" should be the Singapore Wrapped:

- A map heatprint of everywhere the user went.
- A taste archetype.
- Top ranked places.
- Fun but tasteful insights.
- A friend match score or public profile preview.
- Shareable story-style visuals.

The judge should remember the phrase:

> "This is Spotify Wrapped for your city taste."

---

## 5. Scope

### 5.1 Must-Have MVP

1. Landing / Home
   - Shows user's Singapore map with visited places.
   - Shows top ranked places.
   - Provides prominent "Add place" action.

2. Add Place Search
   - Manual search box.
   - Uses GrabMaps keyword search endpoint.
   - Shows place results with name, address, category if available.
   - Allows selection.
   - Allows custom fallback if no suitable result appears.

3. Beli-Like Rating Funnel
   - Initial sentiment: liked, fine, disliked.
   - Optional detail fields:
     - Who did you go with?
     - Labels.
     - Notes.
     - Favorite activity.
     - Photos, implemented as local mock/upload preview if feasible.
     - Visit date.
   - Skip option.

4. Pairwise Ranking
   - Compare the new place against prior visited places.
   - Store comparison history.
   - Update ranking score and ordered list.
   - Finish with "This is now your #N place in Singapore."

5. Personal Rankings
   - Shows ranked places.
   - Filter or highlight by liked/fine/disliked.
   - Shows labels and visit metadata.

6. Map Profile
   - Renders Singapore map.
   - Shows pins/circles for visited places.
   - Pin color reflects sentiment or rank tier.
   - Clicking a pin shows place card.
   - Attribution remains visible.

7. Singapore Wrapped
   - Story-like or dashboard-like share view.
   - Includes map heatprint, top 5 places, archetype, stats, labels, and friend/social tease.
   - Looks impressive without requiring export to work.

8. Seed Data
   - Include enough places and friend profiles for a high-impact demo.
   - Demo should not depend on a completely empty account.

### 5.2 Should-Have

1. Friend profiles
   - Show seeded friends.
   - Public rankings.
   - View friend's Singapore Wrapped.

2. Taste match score
   - Compare user's ranked places and labels against a friend's profile.
   - Display match score and shared favorites.

3. Share card export
   - Export Wrapped card to PNG using `html-to-image` or similar.
   - If export is unreliable, keep the share-ready visual screen.

4. Public profile view
   - A route such as `/u/will` that displays a polished shareable profile.

### 5.3 Could-Have

1. Recommendations
   - "Places you might like next."
   - Based on labels, high-ranked places, and nearby GrabMaps results.

2. Nearby discovery
   - Use GrabMaps nearby endpoint around a favorite place or Singapore center.

3. Trip replay
   - Animated sequence of visited pins by date.

4. Category-specific rankings
   - Best parks, best malls, best views, best "chaos", best date spots.

5. Route-like memory trail
   - Draw a simple chronological line connecting visits.
   - Do not let this become a routing demo.

### 5.4 Won't-Have For Hackathon MVP

- Real user authentication.
- Real follower graph backend.
- Production image upload storage.
- Real-time friend feed.
- Full route planning.
- Notifications.
- Daily companion prompts.
- Complex itinerary planning.
- Native mobile app.

---

## 6. Information Architecture

Recommended routes:

- `/` - Main app dashboard and map.
- `/add` or modal on `/` - Add place flow.
- `/rankings` - Full ranked list.
- `/wrapped` - Singapore Wrapped for current user.
- `/friends` - Seeded friend list and taste matches.
- `/u/[username]` - Public profile / friend profile view. Can be static seeded data.

For a hackathon, the add flow can be a modal over the main map instead of a full route.

Primary navigation:

- Map
- Rankings
- Wrapped
- Friends

Primary action:

- Add place

---

## 7. Core User Flows

### 7.1 Flow A: Add And Rank A Place

Goal: User adds a place they visited and ranks it against prior places.

Entry points:

- Home "Add place" button.
- Empty state "Start your Singapore map."
- Rankings screen "Add another place."

Steps:

1. Search
   - User types a place name.
   - App debounces query around 300 ms.
   - App calls server route that proxies GrabMaps Places keyword search.
   - Results display name, address, category, neighborhood if available.

2. Select Place
   - User selects one result.
   - App stores canonical GrabMaps metadata if available:
     - `poi_id`
     - `name`
     - `formatted_address`
     - `location.latitude`
     - `location.longitude`
     - `category` or `business_type`
     - `administrative_areas`

3. Initial Sentiment
   - Prompt: "How was it?"
   - Options:
     - "Liked it"
     - "It was fine"
     - "Did not like it"
   - This assigns an initial sentiment and seed ranking score.

4. Optional Details
   - Prompt: "Add the details that make it yours."
   - Optional fields:
     - Who did you go with?
     - Good for labels.
     - Vibe labels.
     - Expressive labels.
     - Favorite activity.
     - Notes.
     - Visit date.
     - Photos.
   - User can skip.

5. Pairwise Ranking
   - Prompt: "Let's place it in your Singapore ranking."
   - Ask comparisons against selected existing places.
   - Example: "Would you rank Fort Canning Park above Tiong Bahru Bakery?"
   - User answers:
     - "Yes, above it"
     - "No, below it"
     - Optional: "Too different" / skip comparison
   - Repeat 3-6 times or until confidence threshold is met.

6. Result
   - Display: "Fort Canning Park is now #4 in your Singapore."
   - Show movement/rank.
   - Offer buttons:
     - "View ranking"
     - "See on map"
     - "Add another"

Acceptance criteria:

- User can complete this flow in under 60 seconds.
- Optional details can be skipped without blocking ranking.
- New place appears on map and ranked list immediately.
- Pairwise answers persist locally.
- Ranking order changes based on comparisons.

### 7.2 Flow B: Explore Personal City Profile

Goal: User sees their city taste as a map and ranked list.

Main dashboard sections:

- Map of Singapore with visited place pins.
- Top 5 places.
- Taste summary.
- Recent additions.
- Call to generate Singapore Wrapped.

Map behavior:

- Pins are colored by sentiment:
  - Liked: green.
  - Fine: yellow / amber.
  - Disliked: red / coral.
- Optional rank tier:
  - Top 3 pins get a stronger visual treatment.
  - Top 10 pins may have number badges.
- Clicking a pin opens a place card:
  - Place name.
  - Current rank.
  - Sentiment.
  - Labels.
  - Note excerpt.
  - Visit date.
  - "Open details" optional.

Ranking behavior:

- List sorted by current score descending.
- Show rank number, place name, category, neighborhood, and top labels.
- Include a "public" visual feel even if all data is local.

Acceptance criteria:

- Map and list reflect same data.
- Pins are visible and readable on Singapore viewport.
- User can identify top places without reading dense text.

### 7.3 Flow C: Singapore Wrapped

Goal: User generates an impressive shareable artifact summarizing their Singapore taste.

Wrapped should be the demo climax. It should feel like a polished consumer share card, not an analytics dashboard.

Recommended layout:

1. Cover Card
   - "Will's Singapore Wrapped"
   - "14 places. 7 neighborhoods. 1 very specific city taste."
   - Visual: stylized Singapore map with glowing visited pins.

2. Taste Archetype Card
   - Example archetypes:
     - Hidden-Gem Maximalist
     - Cafe Cartographer
     - Viewpoint Collector
     - Hawker Loyalist
     - Museum Drifter
     - Chaos Romantic
     - Night-Market Optimist
   - Example copy:
     - "You kept choosing places with texture: old neighborhoods, food courts, quiet parks, and one extremely committed mall."

3. Top Places Card
   - Top 5 ranked places.
   - Include category, neighborhood, and one label per place.

4. City Heatprint Card
   - Map with visited pins and soft heat circles.
   - Highlights explored clusters.
   - Label: "Your Singapore heatprint."

5. Taste Stats Card
   - "Most used label"
   - "Favorite neighborhood"
   - "Highest-ranked category"
   - "Most polarizing place"
   - "Best day"

6. Social Card
   - "Your closest taste match: Maya, 82%."
   - Shared favorites and places one person loved that the other missed.

7. Share CTA
   - "Share your Singapore Wrapped."
   - If export works, provide PNG download.
   - If export is not implemented, provide polished share preview and copy link button.

Acceptance criteria:

- Wrapped must look visually strong at laptop presentation size.
- It must be useful even with seeded data.
- It must include a map-based visualization.
- It must be understandable without explanation.

### 7.4 Flow D: Friend Taste Match

Goal: User compares their city taste to a friend.

MVP can use seeded friend profiles.

Friend list:

- Name.
- Avatar initials.
- City archetype.
- Number of places ranked.
- Taste match score.
- Top 3 places.

Friend profile:

- Public ranked places.
- Friend's Singapore Wrapped preview.
- Shared places.
- Places they loved that user has not ranked.

Taste match:

- Display a score from 0 to 100.
- Use lightweight formula described in section 11.

Acceptance criteria:

- At least two seeded friends exist.
- User can open a friend profile.
- User can see friend's public ranking and match score.

---

## 8. UX Requirements

### 8.1 Visual Direction

The UI should feel polished, consumer, and lightly playful.

Recommended visual traits:

- Clean white or warm off-white app shell.
- Strong black/dark text.
- Accent colors tied to sentiment:
  - Loved / liked: fresh green.
  - Fine: amber.
  - Did not like: coral/red.
  - Social / match: blue.
- Avoid making the whole app one color.
- Avoid heavy gradients except subtle Wrapped moments.
- Use rounded cards sparingly.
- Map should feel like the main canvas, not a tiny thumbnail.

The app should avoid looking like:

- A corporate dashboard.
- A dense GIS tool.
- A generic travel landing page.

### 8.2 Tone And Copy

Voice:

- Confident.
- Short.
- Taste-aware.
- Lightly playful.

Examples:

- "How was it?"
- "Add the details that make it yours."
- "Let's place it in your Singapore ranking."
- "Your Singapore has a type."
- "You are a Hidden-Gem Maximalist."
- "Maya loved 3 places you missed."

Avoid:

- Long onboarding text.
- Explaining obvious controls.
- Overly cute mascots.
- AI companion language.

### 8.3 Mobile And Desktop

Prioritize desktop/laptop for judging, but the app should feel mobile-inspired because Beli-like capture is naturally mobile.

Desktop layout:

- Left panel for rankings / actions.
- Main map on the right or full-width map with overlay panels.
- Wrapped can be centered with story card aspect ratios.

Mobile layout:

- Map first.
- Bottom sheet for place details.
- Add flow as full-screen modal.

For hackathon demo, desktop polish is more important.

### 8.4 Interaction Details

Add flow:

- Keep steps obvious with progress indicator:
  - 1 Search
  - 2 Rate
  - 3 Details
  - 4 Rank
- Provide "Skip" on optional detail step only.
- Provide "Finish for now" after at least one pairwise comparison if needed.

Search:

- Debounce input.
- Show loading skeleton.
- Show empty state:
  - "No exact match. Add it as a custom place?"
- Show API errors gracefully:
  - "Search is taking a moment. Try again."

Ranking:

- Pairwise cards should show enough context:
  - New place on left, existing place on right.
  - Existing place rank and labels.
  - Buttons are large and clear.
- Show progress:
  - "Comparison 2 of 5."

Wrapped:

- Include motion if feasible:
  - Pins pulse.
  - Cards slide in.
  - Rank numbers count up.
- Motion should not be required for comprehension.

---

## 9. Functional Requirements

### 9.1 Place Search

Requirement:

- User can search for any place in Singapore and select it as a visited place.

API:

- Server route: `GET /api/grab/search?keyword=<keyword>&country=SGP&location=1.3521,103.8198&limit=10`
- Upstream: `GET https://maps.grab.com/api/v1/maps/poi/v1/search`
- Headers: `Authorization: Bearer ${GRABMAPS_API_KEY}`

Parameters:

- `keyword`: required.
- `country`: default `SGP`.
- `location`: default `1.3521,103.8198` to bias Singapore results.
- `limit`: default `8` or `10`.

Result mapping:

- `poi_id` -> `externalId`
- `name`
- `formatted_address`
- `location.latitude`
- `location.longitude`
- `category` or `business_type`
- `administrative_areas` -> derive neighborhood if possible

Custom fallback:

- If no results are suitable, allow "Add custom place".
- Custom place requires:
  - Name from typed query.
  - Optional category.
  - Approximate location:
    - Use Singapore center if no coordinate is available, or
    - Allow user to choose a neighborhood from a small list and assign seeded coordinates.
- Clearly mark custom places as `source: "custom"`.

Acceptance criteria:

- Search returns visible results.
- Selecting a result creates a draft place.
- App handles missing `category` or `formatted_address`.
- App does not crash if API returns no places.

### 9.2 Initial Sentiment

Requirement:

- User gives quick initial feedback before deeper ranking.

Options:

- `liked`
- `fine`
- `disliked`

Seed scores:

- `liked`: 1500
- `fine`: 1200
- `disliked`: 900

This seed score is only a starting point. Pairwise comparisons determine final rank.

Acceptance criteria:

- Sentiment is required.
- Sentiment affects pin color and initial ranking position.

### 9.3 Optional Details

Requirement:

- User can enrich a visit but is not required to.

Fields:

- `companions`: array of strings.
  - Examples: "solo", "partner", "friends", "family", "coworkers".
- `labels`: array of selected labels.
- `customLabels`: optional array.
- `note`: free text, recommended max 280 characters.
- `favoriteActivity`: short text.
- `visitDate`: date, default today.
- `photos`: local preview objects or placeholder URLs.

Label categories:

Good For:

- Solo wander
- Date
- Family
- Friends
- Work session
- First-time visitor
- Rainy day
- Late night
- Quick stop
- Long hang

Vibe:

- Hidden gem
- Iconic
- Calm
- Chaotic
- Scenic
- Cozy
- Luxe
- Local favorite
- Tourist classic
- Weirdly charming

Expressive:

- Main character walk
- Worth the queue
- Would bring parents
- Would bring a first date
- Best after midnight
- Accidentally perfect
- Once was enough
- Needed better company
- Surprisingly elite
- Screenshot-worthy

Activity:

- Eat
- Drink
- Shop
- Walk
- Work
- Rest
- Learn
- People-watch
- Take photos
- Meet friends

Acceptance criteria:

- User can skip details.
- Selected labels appear on place card and Wrapped stats.
- Notes do not break layout.

### 9.4 Pairwise Ranking

Requirement:

- User ranks a new place by comparing it to existing places.

Design goal:

- Feel like Beli's ranking mechanic.
- Avoid asking too many questions.
- Produce a satisfying "now ranked #N" result.

Minimum viable algorithm:

- Maintain a numeric `score` for every user-place rating.
- Store every pairwise comparison.
- Use an Elo-style online update as a practical Bradley-Terry approximation.

Data:

- Each comparison stores:
  - `winnerRatingId`
  - `loserRatingId`
  - `skipped`
  - `createdAt`

Probability:

```ts
function expectedScore(scoreA: number, scoreB: number): number {
  return 1 / (1 + Math.pow(10, (scoreB - scoreA) / 400));
}
```

Update:

```ts
function updateScores(winnerScore: number, loserScore: number, k = 32) {
  const expectedWinner = expectedScore(winnerScore, loserScore);
  const expectedLoser = expectedScore(loserScore, winnerScore);
  return {
    winner: winnerScore + k * (1 - expectedWinner),
    loser: loserScore + k * (0 - expectedLoser),
  };
}
```

Comparison selection:

For a new place:

1. If user has fewer than 2 existing places:
   - Ask against all existing places.
2. If user has 2-8 existing places:
   - Ask 2-4 comparisons.
3. If user has more than 8 existing places:
   - Ask 4-6 comparisons.

Pick comparison candidates by current sorted rank:

- First compare against the middle-ranked place.
- Then compare near the inferred insertion point.
- Include one place near the top if the new place is initially `liked`.
- Include one place near the bottom if the new place is initially `disliked`.

Stop conditions:

- Reached max comparisons.
- User skips twice.
- Rank position stabilizes across two comparisons.

Output:

- Sort all places by score descending.
- Assign rank numbers.
- Show resulting rank.

Acceptance criteria:

- Ranking changes based on user answers.
- Comparisons persist.
- The algorithm handles first place, second place, and many places.
- User can skip a comparison without breaking flow.

### 9.5 Personal Rankings

Requirement:

- User can view ranked places in Singapore.

List item must show:

- Rank number.
- Place name.
- Sentiment.
- Category or custom type.
- Neighborhood if available.
- Top 1-3 labels.
- Optional note excerpt.

Filters:

- All.
- Liked.
- Fine.
- Did not like.

Nice-to-have filters:

- Label.
- Category.
- Companion.

Acceptance criteria:

- Rankings update after pairwise comparison.
- Top 5 are visually distinct.
- Empty state guides user to add first place.

### 9.6 Map Profile

Requirement:

- User sees places on a Singapore map.

Map implementation options:

Preferred production-shaped option:

- Use MapLibre GL JS.
- Create server route `/api/grab/style?theme=basic`.
- Server fetches `https://maps.grab.com/api/style.json?theme=basic` with Bearer token.
- Client uses returned JSON as MapLibre `style`.

Alternative:

- Use `grab-maps` builder library if package/CDN loads cleanly.

Map center:

- Singapore: `[103.8198, 1.3521]` for MapLibre `center` because MapLibre uses `[lng, lat]`.
- Zoom: 11.5-12.5.

Pin behavior:

- Use MapLibre markers or GeoJSON circle layer.
- Pin color by sentiment.
- Top-ranked places show rank badge.
- Clicking opens popup or side panel.

Heatprint behavior:

- MVP: soft circles around visited pins, radius based on score or rank.
- Better: GeoJSON heatmap layer if time permits.

Attribution:

- Keep MapLibre attribution control visible.
- Ensure visible text includes `Grab | OpenStreetMap contributors` where feasible.

Acceptance criteria:

- Map loads with GrabMaps style.
- API key is not exposed directly in browser code.
- Pins render at correct coordinates.
- User can inspect a pin.
- Map remains usable if style fetch fails by showing a graceful error.

### 9.7 Singapore Wrapped

Requirement:

- Generate shareable summary based on user's ranked places.

Inputs:

- Places.
- Rankings.
- Labels.
- Visit dates.
- Categories.
- Neighborhoods.
- Companions.
- Pairwise comparison data.

Derived stats:

- Total places ranked.
- Total neighborhoods.
- Top 5 places.
- Top category.
- Most used label.
- Favorite neighborhood.
- Most recent addition.
- Highest-ranked expressive label.
- Taste archetype.
- Friend taste match.

Archetype logic:

Use simple deterministic scoring from labels/categories:

- Hidden-Gem Maximalist:
  - High count of "Hidden gem", "Local favorite", non-iconic categories.
- Cafe Cartographer:
  - Many cafes, work sessions, cozy labels.
- Viewpoint Collector:
  - Scenic, screenshot-worthy, parks, viewpoints.
- Hawker Loyalist:
  - Food and beverage, hawker-like labels, local favorite.
- Museum Drifter:
  - Museums, learn, calm, solo wander.
- Chaos Romantic:
  - Chaotic, late night, weirdly charming, nightlife, markets.
- First-Time Icon:
  - Iconic, tourist classic, screenshot-worthy, attractions.

If no clear winner, default to "City Collector".

Wrapped card content:

- Cover:
  - Title: "[Name]'s Singapore Wrapped"
  - Subtitle: "[N] places ranked across [M] neighborhoods."
- Archetype:
  - Title: "Your city type: [Archetype]"
  - Body: 1-2 sentences.
- Top 5:
  - Ranked list.
- Heatprint:
  - Map visual.
- Taste stats:
  - 4-6 stat pills.
- Social:
  - Friend match.

Acceptance criteria:

- Wrapped works with seeded data.
- Wrapped updates after adding a new place if feasible.
- Wrapped is visually demo-ready.

### 9.8 Friends And Social

Requirement:

- User can view seeded friends and their public rankings.

MVP data:

- Include 2-3 seeded friends:
  - Maya: Cafe Cartographer.
  - Jun: Hawker Loyalist.
  - Priya: Viewpoint Collector.

Friend profile:

- Name.
- Archetype.
- Ranked places.
- Public labels.
- Wrapped preview.

Taste match:

- Display score and explanation:
  - "82% match because you both rank quiet parks and neighborhood cafes highly."

Acceptance criteria:

- Friend screens are clearly demo data but feel real.
- User can compare with at least one friend.

---

## 10. Data Model

Use TypeScript types like the following.

```ts
type Sentiment = "liked" | "fine" | "disliked";

type PlaceSource = "grabmaps" | "custom" | "seed";

type Place = {
  id: string;
  source: PlaceSource;
  externalId?: string;
  name: string;
  formattedAddress?: string;
  lat: number;
  lng: number;
  countryCode: "SGP";
  city: "Singapore";
  category?: string;
  businessType?: string;
  neighborhood?: string;
  administrativeAreas?: Array<{
    type: string;
    name: string;
  }>;
  createdAt: string;
};

type VisitDetails = {
  companions: string[];
  labels: string[];
  customLabels: string[];
  note?: string;
  favoriteActivity?: string;
  visitDate: string;
  photos: Array<{
    id: string;
    url: string;
    localOnly?: boolean;
  }>;
};

type UserPlaceRating = {
  id: string;
  userId: string;
  placeId: string;
  city: "Singapore";
  sentiment: Sentiment;
  score: number;
  rank?: number;
  details: VisitDetails;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};

type PairwiseComparison = {
  id: string;
  userId: string;
  city: "Singapore";
  winnerRatingId?: string;
  loserRatingId?: string;
  ratingAId: string;
  ratingBId: string;
  skipped: boolean;
  createdAt: string;
};

type UserProfile = {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  homeCity?: string;
  followingIds: string[];
  createdAt: string;
};

type FriendProfile = UserProfile & {
  archetype: string;
  seeded: true;
};

type WrappedSnapshot = {
  id: string;
  userId: string;
  city: "Singapore";
  totalPlaces: number;
  totalNeighborhoods: number;
  topPlaceRatingIds: string[];
  archetype: string;
  topLabels: string[];
  favoriteNeighborhood?: string;
  favoriteCategory?: string;
  tasteMatch?: {
    friendUserId: string;
    score: number;
    sharedPlaceIds: string[];
  };
  generatedAt: string;
};
```

Local persistence:

- Store all app state in LocalStorage under key `placeprint:v1`.
- Include schema version.
- Provide reset demo data action hidden in settings or dev panel.

Recommended state shape:

```ts
type AppState = {
  version: 1;
  currentUserId: string;
  users: Record<string, UserProfile | FriendProfile>;
  places: Record<string, Place>;
  ratings: Record<string, UserPlaceRating>;
  comparisons: Record<string, PairwiseComparison>;
};
```

---

## 11. Ranking And Matching Algorithms

### 11.1 Place Ranking

Use score descending.

Ranking recomputation:

```ts
function recomputeRanks(ratings: UserPlaceRating[]): UserPlaceRating[] {
  return [...ratings]
    .sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt))
    .map((rating, index) => ({ ...rating, rank: index + 1 }));
}
```

Initial score by sentiment:

- Liked: 1500
- Fine: 1200
- Disliked: 900

Comparison update:

- Use Elo-style formula in section 9.4.
- Use `k = 32`.
- Optional: use `k = 24` after many comparisons to reduce volatility.

### 11.2 Taste Match Score

Calculate a friend match score from 0 to 100.

Inputs:

- Shared places.
- Label overlap.
- Sentiment similarity.
- Ranking similarity.
- Category overlap.

Simple formula:

```ts
matchScore =
  0.35 * sharedPlaceAffinity +
  0.25 * labelAffinity +
  0.20 * categoryAffinity +
  0.20 * rankAffinity
```

Where:

- `sharedPlaceAffinity`: Jaccard overlap of place ids, boosted when both liked same place.
- `labelAffinity`: Jaccard overlap of labels.
- `categoryAffinity`: Jaccard overlap of categories among top places.
- `rankAffinity`: for shared places, compare relative rank closeness.

Hackathon simplification:

- If too much to implement, use label/category overlap plus seeded explanatory copy.

Acceptance:

- The score should feel plausible.
- Do not claim scientific precision.

### 11.3 Archetype Selection

Create a scoring table.

Example:

```ts
const archetypeWeights = {
  "Hidden-Gem Maximalist": ["Hidden gem", "Local favorite", "Weirdly charming", "Solo wander"],
  "Cafe Cartographer": ["Cozy", "Work session", "Coffee", "Long hang"],
  "Viewpoint Collector": ["Scenic", "Screenshot-worthy", "Walk", "Take photos"],
  "Hawker Loyalist": ["Local favorite", "Eat", "Worth the queue"],
  "Museum Drifter": ["Learn", "Calm", "Solo wander"],
  "Chaos Romantic": ["Chaotic", "Late night", "Best after midnight", "Weirdly charming"],
  "First-Time Icon": ["Iconic", "Tourist classic", "Screenshot-worthy"],
};
```

Add category boosts:

- Cafe/coffee: Cafe Cartographer.
- Food and beverage/hawker: Hawker Loyalist.
- Park/viewpoint: Viewpoint Collector.
- Museum/gallery: Museum Drifter.
- Mall/market/nightlife: Chaos Romantic or First-Time Icon depending labels.

---

## 12. GrabMaps Integration Requirements

### 12.1 Environment Variables

Use:

```bash
GRABMAPS_API_KEY=bm_your_key_here
NEXT_PUBLIC_APP_NAME=PlacePrint
```

Do not expose `GRABMAPS_API_KEY` to the client.

### 12.2 Server API Routes

Recommended routes:

```txt
GET /api/grab/style?theme=basic
GET /api/grab/search?keyword=...&country=SGP&location=1.3521,103.8198&limit=10
GET /api/grab/nearby?location=1.3521,103.8198&radius=1&limit=10&rankBy=distance
```

Only style and search are must-have. Nearby is optional.

### 12.3 Style Route

Upstream:

```txt
GET https://maps.grab.com/api/style.json?theme=basic
Authorization: Bearer <API_KEY>
```

Response:

- Return JSON style object to client.

Client:

```ts
const style = await fetch("/api/grab/style?theme=basic").then((r) => r.json());
new maplibregl.Map({
  container,
  style,
  center: [103.8198, 1.3521],
  zoom: 12,
});
```

### 12.4 Search Route

Upstream:

```txt
GET https://maps.grab.com/api/v1/maps/poi/v1/search?keyword=Marina%20Bay%20Sands&country=SGP&location=1.3521,103.8198&limit=10
Authorization: Bearer <API_KEY>
```

Response:

- Normalize response to a stable client shape.

```ts
type SearchPlaceResult = {
  externalId?: string;
  name: string;
  formattedAddress?: string;
  lat: number;
  lng: number;
  category?: string;
  businessType?: string;
  neighborhood?: string;
  raw?: unknown;
};
```

### 12.5 Nearby Route Optional

Use only for nice-to-have recommendations.

Upstream:

```txt
GET https://maps.grab.com/api/v1/maps/place/v2/nearby?location=1.3521,103.8198&radius=1&limit=10&rankBy=distance
Authorization: Bearer <API_KEY>
```

Remember:

- Radius is in kilometres, not meters.

### 12.6 Reverse Geo Optional

Not needed because the user chose manual search. Can be a future enhancement.

Upstream:

```txt
GET https://maps.grab.com/api/v1/maps/poi/v1/reverse-geo?location=1.2834,103.8607
Authorization: Bearer <API_KEY>
```

### 12.7 Routing Optional

Do not build routing unless all core features are done.

If used for a "memory trail" or "next place" enhancement:

- Endpoint: `GET https://maps.grab.com/api/v1/maps/eta/v1/direction`
- Default coordinates are `lng,lat`.
- Use `overview=full` to get route geometry.
- Distance is meters.
- Duration is seconds.

---

## 13. Seed Data

Include seed data so the demo has immediate depth.

### 13.1 Current User Seed Places

Use a mix of well-known Singapore examples and varied place types. Exact coordinates can come from GrabMaps search at runtime or be static approximate values if needed.

Suggested places:

1. Tiong Bahru Bakery
   - Category: cafe
   - Labels: Cozy, Worth the queue, Long hang
   - Sentiment: liked
2. Gardens by the Bay
   - Category: attraction / park
   - Labels: Iconic, Scenic, First-time visitor
   - Sentiment: liked
3. Fort Canning Park
   - Category: park
   - Labels: Main character walk, Calm, Solo wander
   - Sentiment: liked
4. Lau Pa Sat
   - Category: food
   - Labels: Tourist classic, Chaotic, Late night
   - Sentiment: fine
5. National Gallery Singapore
   - Category: museum
   - Labels: Learn, Calm, Screenshot-worthy
   - Sentiment: liked
6. Haji Lane
   - Category: street / neighborhood
   - Labels: Weirdly charming, Take photos, Friends
   - Sentiment: liked
7. Orchard Road
   - Category: shopping street
   - Labels: Iconic, Chaotic, Once was enough
   - Sentiment: fine
8. Maxwell Food Centre
   - Category: hawker centre
   - Labels: Local favorite, Worth the queue, Eat
   - Sentiment: liked
9. Marina Bay Sands
   - Category: hotel / attraction
   - Labels: Iconic, Screenshot-worthy, Luxe
   - Sentiment: fine
10. Jewel Changi Airport
    - Category: mall / airport
    - Labels: Screenshot-worthy, First-time visitor, Surprisingly elite
    - Sentiment: liked
11. East Coast Park
    - Category: park
    - Labels: Scenic, Long hang, Friends
    - Sentiment: liked
12. Bugis Street
    - Category: market
    - Labels: Chaotic, Quick stop, Weirdly charming
    - Sentiment: fine
13. Chinatown Complex
    - Category: hawker / market
    - Labels: Local favorite, Eat, Hidden gem
    - Sentiment: liked
14. Esplanade
    - Category: arts / waterfront
    - Labels: Scenic, Main character walk, Calm
    - Sentiment: liked

Top rankings should place a few non-obvious choices above obvious landmarks to reinforce taste:

- #1 Fort Canning Park or Chinatown Complex
- #2 National Gallery Singapore
- #3 Tiong Bahru Bakery
- #4 East Coast Park
- #5 Gardens by the Bay

This makes the product feel personal rather than tourist-list generic.

### 13.2 Friend Seed Profiles

Friend 1:

- Name: Maya
- Archetype: Cafe Cartographer
- Taste: cafes, cozy work spots, quiet neighborhoods.
- Match with user: 82%.
- Loves: Tiong Bahru Bakery, National Gallery cafe, Haji Lane, Joo Chiat.

Friend 2:

- Name: Jun
- Archetype: Hawker Loyalist
- Taste: hawker centres, late-night food, local classics.
- Match with user: 68%.
- Loves: Maxwell Food Centre, Chinatown Complex, Lau Pa Sat, Old Airport Road.

Friend 3:

- Name: Priya
- Archetype: Viewpoint Collector
- Taste: parks, waterfronts, skyline views, photo walks.
- Match with user: 74%.
- Loves: Gardens by the Bay, East Coast Park, Esplanade, Henderson Waves.

---

## 14. Screen Specifications

### 14.1 Home / Map Screen

Purpose:

- Give immediate sense of a personal Singapore map.
- Drive add-place and Wrapped flow.

Layout:

- Header:
  - PlacePrint logo/name.
  - Nav: Map, Rankings, Wrapped, Friends.
  - Primary action: Add place.
- Main:
  - Large Singapore map.
  - Overlay or side panel:
    - "Will's Singapore"
    - Total ranked places.
    - Archetype.
    - Top 3 places.
    - Button: Generate Singapore Wrapped.
- Secondary panel:
  - Recent additions or quick stats.

States:

- Loading map.
- Map API error.
- No places.
- Seeded demo loaded.

### 14.2 Add Place Modal

Purpose:

- Fast capture flow.

Step 1: Search

- Search input.
- Result list.
- Custom fallback.

Step 2: Sentiment

- Three large choices.
- Minimal copy.

Step 3: Details

- Optional fields.
- Labels grouped with chips.
- Notes.
- Visit date.
- Skip button.

Step 4: Pairwise Rank

- New place card.
- Existing comparison card.
- Question.
- Buttons.
- Progress.

Step 5: Result

- Rank announcement.
- Mini map or place card.
- CTA buttons.

### 14.3 Rankings Screen

Purpose:

- Make Beli-like ranking obvious.

Layout:

- Header:
  - "Your Singapore rankings"
  - count.
- Filter pills.
- Ranked list.
- Right side or top:
  - Small map preview.
  - Taste stats.

List item:

- `#1`
- Place name.
- Neighborhood/category.
- Sentiment badge.
- Labels.
- Optional note snippet.

### 14.4 Wrapped Screen

Purpose:

- Demo climax.

Layout option:

- Story-card carousel, or one scrollable share poster.

Recommended for speed:

- One scrollable page with stacked designed cards.
- Include a sticky "Share" / "Export" button if export is implemented.

Required cards:

- Cover.
- Archetype.
- Heatprint map.
- Top 5.
- Taste stats.
- Friend match.

### 14.5 Friends Screen

Purpose:

- Show social layer without building full social network.

Layout:

- Friend cards.
- Each card:
  - Name.
  - Archetype.
  - Match score.
  - Top 3 places.
  - Button: View profile.

### 14.6 Public Profile Screen

Purpose:

- Shareable taste profile.

Layout:

- User hero:
  - Name.
  - Archetype.
  - Places ranked.
- Map.
- Public ranking.
- Wrapped preview.

---

## 15. Implementation Plan

### 15.1 Recommended File Structure

```txt
src/
  app/
    page.tsx
    rankings/page.tsx
    wrapped/page.tsx
    friends/page.tsx
    u/[username]/page.tsx
    api/grab/style/route.ts
    api/grab/search/route.ts
    api/grab/nearby/route.ts
  components/
    map/PlaceMap.tsx
    map/PlaceMarker.tsx
    add-place/AddPlaceModal.tsx
    add-place/SearchStep.tsx
    add-place/SentimentStep.tsx
    add-place/DetailsStep.tsx
    add-place/PairwiseStep.tsx
    add-place/ResultStep.tsx
    rankings/RankingList.tsx
    rankings/RankingCard.tsx
    wrapped/WrappedView.tsx
    wrapped/WrappedCard.tsx
    friends/FriendCard.tsx
    ui/
  lib/
    grabmaps.ts
    ranking.ts
    matching.ts
    archetypes.ts
    storage.ts
    seed.ts
    types.ts
    utils.ts
  styles/
```

If using a simpler Vite app, preserve the same conceptual module split.

### 15.2 Build Order

Build in this order:

1. Project setup and styling foundation.
2. Data types, seed data, localStorage.
3. Ranking algorithm.
4. Home screen with seeded rankings.
5. GrabMaps style route and map rendering.
6. Map pins from seed data.
7. Search API route and search UI.
8. Add-place modal through sentiment/details.
9. Pairwise ranking flow and state update.
10. Wrapped screen.
11. Friend screen and match score.
12. Export/share polish if time remains.

### 15.3 Timebox For 7-Hour Hackathon

Hour 0-1:

- Setup Next.js/Vite.
- Tailwind.
- Types and seed data.
- Basic layout.

Hour 1-2:

- GrabMaps style route.
- Map renders.
- Seed pins render.
- Attribution visible.

Hour 2-3:

- Rankings list.
- Ranking algorithm.
- Add place modal shell.

Hour 3-4:

- GrabMaps search route.
- Search step.
- Sentiment and details steps.

Hour 4-5:

- Pairwise ranking.
- Result state.
- Map/list update.

Hour 5-6:

- Singapore Wrapped.
- Archetype and stats.
- Heatprint visual.

Hour 6-7:

- Friends/match if not already done.
- Polish.
- Demo script.
- Error states.
- Final QA.

If behind schedule:

- Drop friend profile depth.
- Drop image export.
- Keep Wrapped visual, ranking loop, and map.

---

## 16. Acceptance Criteria Summary

The prototype is successful if:

1. It loads a Singapore map using GrabMaps-authenticated style.
2. It shows a seeded user's ranked visited places.
3. It lets the user search for a Singapore place with GrabMaps Places search.
4. It lets the user rate the selected place through a Beli-like sentiment step.
5. It lets the user optionally add labels, notes, companion, activity, date, and photos/mock photos.
6. It asks pairwise ranking questions against prior places.
7. It updates the ranked list and map.
8. It generates a visually polished Singapore Wrapped.
9. It includes a friend taste match or at least a public profile/social preview.
10. It handles missing API key or API failure gracefully.

---

## 17. Edge Cases

Search:

- API key missing.
- No results.
- Result missing coordinates.
- Duplicate place already ranked.
- Slow network.

Ranking:

- First place added.
- Second place added.
- User skips all comparisons.
- Two places have same score.
- User changes sentiment after comparisons, if editing is implemented.

Map:

- Style fetch fails.
- Marker coordinates invalid.
- Map container not sized.
- Attribution hidden by overlay.

Wrapped:

- Too few places.
- No labels.
- No neighborhoods.
- Friend match not available.

Expected handling:

- Never crash.
- Provide clear fallback copy.
- Use seeded defaults where appropriate for demo.

---

## 18. Non-Functional Requirements

Performance:

- Initial app load should feel quick.
- Search should debounce.
- Map should not reinitialize unnecessarily.

Reliability:

- LocalStorage writes should be safe and schema-versioned.
- API errors should be handled.

Security:

- API key stays server-side.
- Do not log API key.

Accessibility:

- Buttons have readable labels.
- Text has sufficient contrast.
- Modal can be closed.
- Keyboard navigation is acceptable for main actions.

Responsiveness:

- Desktop must be polished.
- Mobile should be usable.

---

## 19. Demo Script

Target: 90 seconds.

1. Open home screen.
   - "This is PlacePrint: Beli for places. It turns everywhere you visit into a ranked, shareable city taste profile."

2. Show map.
   - "Here is my Singapore map: parks, hawker centres, streets, malls, museums, cafes. Not just restaurants."

3. Add a place.
   - Click Add place.
   - Search "Fort Canning Park" or another place.
   - Select result.
   - Choose "Liked it."
   - Add labels: Main character walk, Calm, Solo wander.
   - Skip or add short note.

4. Pairwise rank.
   - "Instead of stars, we ask Beli-style comparisons."
   - Answer 2-3 comparisons.
   - Show final rank.

5. Show ranking list.
   - "Now it is ranked into my Singapore taste profile."

6. Show Wrapped.
   - "The payoff is Singapore Wrapped."
   - Show archetype, top places, heatprint, stats.

7. Show friend match.
   - "And because taste is social, I can compare with friends and see whose Singapore I trust."

Closing line:

> "GrabMaps is not just helping me move through the city. It is helping me remember and express my relationship with it."

---

## 20. Nice-To-Have Recommendation Feature

Only build if core app is complete.

Concept:

- "Because you ranked quiet parks and local food highly, try these nearby hidden gems."

Inputs:

- User top labels.
- Top categories.
- GrabMaps nearby search.

Flow:

- User opens recommendations.
- App picks a high-ranked place as taste anchor.
- Calls nearby endpoint within 1-2 km.
- Filters out already visited places.
- Shows 3 suggestions with reason copy.

This should remain secondary. Do not let it overtake Wrapped or ranking.

---

## 21. Copy Bank

App name:

- PlacePrint

Taglines:

- Beli for places.
- Rank your relationship with the city.
- Your city taste, mapped.
- Remember everywhere. Rank what mattered.

Add flow:

- "Where did you go?"
- "How was it?"
- "Add the details that make it yours."
- "Let's place it in your Singapore ranking."
- "This is now your #4 place in Singapore."

Wrapped:

- "Your Singapore has a type."
- "You ranked 14 places across 7 neighborhoods."
- "Your heatprint says you follow good food and quiet corners."
- "Your top place was not the obvious one. Respect."
- "Your closest taste match is Maya."

Friend:

- "Places Maya loved that you missed."
- "Your overlap is strong in cafes and parks."
- "You both liked the quiet version of Singapore."

Error:

- "Search is taking a moment."
- "No exact match. Add your own version of this place?"
- "Map style could not load. Check your GrabMaps API key."

---

## 22. Final Build Priorities

If Claude must make hard tradeoffs, use this priority order:

1. Polished seeded home/map/ranking experience.
2. Real GrabMaps map style and search integration.
3. Complete add-place and pairwise ranking flow.
4. Singapore Wrapped.
5. Friend taste match.
6. Share/export.
7. Recommendations.

The non-negotiable demo spine:

```txt
Map -> Add Place -> Sentiment -> Optional Details -> Pairwise Rank -> Updated Ranking -> Singapore Wrapped
```

Everything else supports that spine.

---

## 23. Definition Of Done

PlacePrint is ready to present when:

- The app runs locally with one command.
- The map loads or shows a clear API-key error.
- Seed data appears on first launch.
- The add-place flow completes without console errors.
- Ranking changes after pairwise comparisons.
- Wrapped looks visually strong enough to screenshot.
- The presenter can complete the 90-second script without waiting on unreliable steps.
- The app clearly communicates "Beli for places" within the first 10 seconds.
