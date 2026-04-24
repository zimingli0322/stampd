# PlacePrint

**Beli for places.**

PlacePrint is a GrabMaps-powered city discovery app where tourists and locals rank everywhere they go in Singapore, build a public taste profile, and discover the city through trusted human taste instead of generic reviews.

Built for the **GrabMaps Hackathon** in the **Discover the City** track.

## Why This Exists

In the era of AI-generated lists, sponsored reels, and anonymous review spam, people trust recommendations less than ever. But they still trust taste.

Beli works because restaurant rankings say something about the person ranking them. Letterboxd works because movie taste is identity. PlacePrint brings that same mechanic to the city itself: parks, hawker centres, museums, viewpoints, malls, streets, nightlife, neighborhoods, and small personal favorites.

PlacePrint does not ask "what is nearby?" It asks:

- Who do you trust?
- What did they actually love?
- What kind of Singapore do their choices reveal?

## One-Sentence Pitch

**Beli ranks restaurants; PlacePrint maps your relationship with an entire city.**

## Demo Flow

Use this path for the hackathon judging demo:

1. Open the Singapore map.
2. Show the seeded taste profile with ranked places and sentiment-colored pins.
3. Click **+ Add Place**.
4. Search for a Singapore place using GrabMaps POI search.
5. Choose an initial sentiment: liked it, it was fine, or did not like it.
6. Add optional context: companions, labels, notes, and visit date.
7. Rank the new place through pairwise comparisons against existing places.
8. Show the updated ranked list.
9. Open **Singapore Wrapped**.
10. Show the user's city archetype, top places, taste stats, and heatprint map.

## What To Look At

- **Map-first city memory:** visited places appear on a GrabMaps-rendered Singapore map.
- **Beli-like capture:** fast sentiment selection and lightweight details, not long reviews.
- **Pairwise ranking:** places are ranked against each other instead of scored with noisy stars.
- **Singapore Wrapped:** a shareable city taste artifact designed to be posted.
- **Trust-based discovery:** friend taste profiles make recommendations feel personal and credible.

## Why GrabMaps

GrabMaps is not just a background map here. It provides the local place layer that makes the product work:

- Authenticated Singapore map rendering through MapLibre.
- Place search for real POIs, categories, coordinates, and neighborhood context.
- Southeast Asia-first geographic coverage and place identity.
- A strong foundation for future discovery features such as nearby recommendations, neighborhood exploration, and friend-based place suggestions.

PlacePrint turns GrabMaps from a movement layer into a taste and discovery layer.

## Ranking Algorithm

PlacePrint uses a pairwise ranking model inspired by Beli.

Instead of asking users for arbitrary star ratings, it asks simple comparison questions:

```txt
Would you rank this place above Fort Canning Park?
Would you rank this place above Maxwell Food Centre?
Would you rank this place above Marina Bay Sands?
```

Under the hood, each place has an Elo-style score. When a user chooses one place over another, the app updates both scores using a Bradley-Terry-style expected win calculation. Beating a highly ranked place moves a new place more than beating a low-ranked place.

This produces rankings that are:

- Easier for users to answer honestly.
- More expressive than stars.
- Harder to fake.
- Better suited to personal taste.

The output is not "this place is 4.2 stars." The output is "this is my number 6 place in Singapore."

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- MapLibre GL JS
- GrabMaps API proxy routes
- LocalStorage persistence for hackathon demo data

## Local Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Add your GrabMaps API key:

```env
GRABMAPS_API_KEY=your_grabmaps_key_here
```

Start the development server:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Environment Variables

| Name | Required | Purpose |
| --- | --- | --- |
| `GRABMAPS_API_KEY` | Yes | Server-side GrabMaps API key used by API proxy routes |

Never commit `.env.local` or any real API key. The repository's `.gitignore` excludes `.env*`.

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Main map and ranked taste profile |
| `/rankings` | Full personal rankings |
| `/wrapped` | Singapore Wrapped shareable city profile |
| `/friends` | Seeded friend taste profiles |
| `/discover` | Taste-based discovery ideas |
| `/u/[username]` | Public profile page |

## GrabMaps API Routes

All GrabMaps calls go through server-side Next.js routes so the API key is never exposed to the browser.

| Local route | Purpose |
| --- | --- |
| `/api/grab/style` | Fetches authenticated GrabMaps style JSON for MapLibre |
| `/api/grab/tiles/[...path]` | Proxies authenticated tile requests |
| `/api/grab/search` | Searches Singapore POIs |
| `/api/grab/nearby` | Fetches nearby or keyword-based place recommendations |

## Judging Positioning

PlacePrint is designed for the **Discover the City** track.

Routing apps move people through a city. PlacePrint helps people build a relationship with a city.

The product thesis is that the future of discovery is not generic top-10 lists. It is trusted, public, taste-based exploration. GrabMaps provides the city graph; PlacePrint adds the human taste graph.

## Demo Talk Track

Use this short framing in a 3-minute presentation:

```txt
Most map apps answer: where should I go?
But in 2026, that question is broken.
The internet is full of AI-generated lists, sponsored reels, and anonymous reviews.
People do not trust generic recommendations anymore. They trust taste.

Beli works because restaurant rankings say something about you.
Letterboxd works because movie taste is identity.
So we built PlacePrint: Beli for places.

It lets tourists and locals rank everywhere they go in Singapore, turn those visits into a taste profile, and discover the city through people they actually trust.

GrabMaps gives us the local place layer: real POIs, coordinates, categories, neighborhoods, and a map canvas for Singapore.
PlacePrint turns that into a social discovery graph.
```

## Deployment

This app should be deployed on Vercel or another platform that supports Next.js server routes.

For Vercel:

1. Import the GitHub repository.
2. Set `GRABMAPS_API_KEY` in Project Settings -> Environment Variables.
3. Deploy.
4. Share the live URL with judges.

GitHub Pages is not sufficient because this app uses server-side API routes to protect the GrabMaps key.

