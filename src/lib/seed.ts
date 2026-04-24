import type {
  Place,
  UserPlaceRating,
  UserProfile,
  FriendProfile,
  AppState,
  Sentiment,
} from "./types";

const CURRENT_USER_ID = "user-will";

const currentUser: UserProfile = {
  id: CURRENT_USER_ID,
  username: "will",
  displayName: "Will",
  avatarColor: "#6366f1",
  homeCity: "Singapore",
  followingIds: ["friend-maya", "friend-jun", "friend-priya"],
  createdAt: "2026-01-15T08:00:00Z",
};

const friends: FriendProfile[] = [
  {
    id: "friend-maya",
    username: "maya",
    displayName: "Maya",
    avatarColor: "#ec4899",
    homeCity: "Singapore",
    followingIds: [CURRENT_USER_ID],
    archetype: "Cafe Cartographer",
    seeded: true,
    createdAt: "2026-01-10T08:00:00Z",
  },
  {
    id: "friend-jun",
    username: "jun",
    displayName: "Jun",
    avatarColor: "#f97316",
    homeCity: "Singapore",
    followingIds: [CURRENT_USER_ID],
    archetype: "Hawker Loyalist",
    seeded: true,
    createdAt: "2026-01-12T08:00:00Z",
  },
  {
    id: "friend-priya",
    username: "priya",
    displayName: "Priya",
    avatarColor: "#14b8a6",
    homeCity: "Singapore",
    followingIds: [CURRENT_USER_ID],
    archetype: "Viewpoint Collector",
    seeded: true,
    createdAt: "2026-01-14T08:00:00Z",
  },
];

type SeedPlace = {
  name: string;
  category: string;
  lat: number;
  lng: number;
  neighborhood: string;
  sentiment: Sentiment;
  labels: string[];
  rank: number;
  score: number;
};

const seedPlaces: SeedPlace[] = [
  {
    name: "Fort Canning Park",
    category: "park",
    lat: 1.2947,
    lng: 103.8462,
    neighborhood: "River Valley",
    sentiment: "liked",
    labels: ["Main character walk", "Calm", "Solo wander"],
    rank: 1,
    score: 1620,
  },
  {
    name: "Chinatown Complex",
    category: "hawker centre",
    lat: 1.2833,
    lng: 103.8441,
    neighborhood: "Chinatown",
    sentiment: "liked",
    labels: ["Local favorite", "Eat", "Hidden gem"],
    rank: 2,
    score: 1600,
  },
  {
    name: "National Gallery Singapore",
    category: "museum",
    lat: 1.2903,
    lng: 103.8515,
    neighborhood: "Downtown Core",
    sentiment: "liked",
    labels: ["Learn", "Calm", "Screenshot-worthy"],
    rank: 3,
    score: 1580,
  },
  {
    name: "Tiong Bahru Bakery",
    category: "cafe",
    lat: 1.2847,
    lng: 103.8318,
    neighborhood: "Tiong Bahru",
    sentiment: "liked",
    labels: ["Cozy", "Worth the queue", "Long hang"],
    rank: 4,
    score: 1560,
  },
  {
    name: "East Coast Park",
    category: "park",
    lat: 1.3008,
    lng: 103.9122,
    neighborhood: "East Coast",
    sentiment: "liked",
    labels: ["Scenic", "Long hang", "Friends"],
    rank: 5,
    score: 1545,
  },
  {
    name: "Gardens by the Bay",
    category: "attraction",
    lat: 1.2816,
    lng: 103.8636,
    neighborhood: "Marina Bay",
    sentiment: "liked",
    labels: ["Iconic", "Scenic", "First-time visitor"],
    rank: 6,
    score: 1530,
  },
  {
    name: "Haji Lane",
    category: "street",
    lat: 1.3016,
    lng: 103.8594,
    neighborhood: "Kampong Glam",
    sentiment: "liked",
    labels: ["Weirdly charming", "Take photos", "Friends"],
    rank: 7,
    score: 1515,
  },
  {
    name: "Maxwell Food Centre",
    category: "hawker centre",
    lat: 1.2804,
    lng: 103.8448,
    neighborhood: "Chinatown",
    sentiment: "liked",
    labels: ["Local favorite", "Worth the queue", "Eat"],
    rank: 8,
    score: 1505,
  },
  {
    name: "Jewel Changi Airport",
    category: "mall",
    lat: 1.3604,
    lng: 103.9893,
    neighborhood: "Changi",
    sentiment: "liked",
    labels: ["Screenshot-worthy", "First-time visitor", "Surprisingly elite"],
    rank: 9,
    score: 1490,
  },
  {
    name: "Esplanade",
    category: "arts",
    lat: 1.2899,
    lng: 103.8557,
    neighborhood: "Downtown Core",
    sentiment: "liked",
    labels: ["Scenic", "Main character walk", "Calm"],
    rank: 10,
    score: 1480,
  },
  {
    name: "Lau Pa Sat",
    category: "food court",
    lat: 1.2806,
    lng: 103.8505,
    neighborhood: "Downtown Core",
    sentiment: "fine",
    labels: ["Tourist classic", "Chaotic", "Late night"],
    rank: 11,
    score: 1250,
  },
  {
    name: "Marina Bay Sands",
    category: "hotel",
    lat: 1.2834,
    lng: 103.8607,
    neighborhood: "Marina Bay",
    sentiment: "fine",
    labels: ["Iconic", "Screenshot-worthy", "Luxe"],
    rank: 12,
    score: 1230,
  },
  {
    name: "Orchard Road",
    category: "shopping",
    lat: 1.3043,
    lng: 103.8318,
    neighborhood: "Orchard",
    sentiment: "fine",
    labels: ["Iconic", "Chaotic", "Once was enough"],
    rank: 13,
    score: 1210,
  },
  {
    name: "Bugis Street",
    category: "market",
    lat: 1.2994,
    lng: 103.8554,
    neighborhood: "Bugis",
    sentiment: "fine",
    labels: ["Chaotic", "Quick stop", "Weirdly charming"],
    rank: 14,
    score: 1195,
  },
];

/* ─── Friend ratings (index = seedPlace index, null = didn't visit) ─── */

type FriendSeedRating = {
  placeIndex: number;
  sentiment: Sentiment;
  labels: string[];
  rank: number;
  score: number;
};

const friendRatings: Record<string, FriendSeedRating[]> = {
  "friend-maya": [
    // Cafe Cartographer — loves cafes, cozy spots, calm vibes
    { placeIndex: 3, sentiment: "liked", labels: ["Cozy", "Work session", "Long hang"], rank: 1, score: 1610 },
    { placeIndex: 0, sentiment: "liked", labels: ["Calm", "Solo wander", "Main character walk"], rank: 2, score: 1580 },
    { placeIndex: 2, sentiment: "liked", labels: ["Learn", "Calm", "Long hang"], rank: 3, score: 1555 },
    { placeIndex: 6, sentiment: "liked", labels: ["Weirdly charming", "Take photos", "Cozy"], rank: 4, score: 1530 },
    { placeIndex: 4, sentiment: "liked", labels: ["Long hang", "Calm", "Friends"], rank: 5, score: 1510 },
    { placeIndex: 9, sentiment: "liked", labels: ["Calm", "Scenic", "Solo wander"], rank: 6, score: 1490 },
    { placeIndex: 8, sentiment: "fine", labels: ["Screenshot-worthy", "Quick stop"], rank: 7, score: 1240 },
    { placeIndex: 12, sentiment: "fine", labels: ["Chaotic", "Once was enough"], rank: 8, score: 1220 },
    { placeIndex: 10, sentiment: "fine", labels: ["Chaotic", "Late night"], rank: 9, score: 1200 },
    { placeIndex: 13, sentiment: "fine", labels: ["Quick stop", "Chaotic"], rank: 10, score: 1190 },
  ],
  "friend-jun": [
    // Hawker Loyalist — loves hawker centres, food, local favorites
    { placeIndex: 1, sentiment: "liked", labels: ["Local favorite", "Eat", "Worth the queue"], rank: 1, score: 1630 },
    { placeIndex: 7, sentiment: "liked", labels: ["Local favorite", "Eat", "Worth the queue"], rank: 2, score: 1600 },
    { placeIndex: 10, sentiment: "liked", labels: ["Eat", "Late night", "Local favorite"], rank: 3, score: 1570 },
    { placeIndex: 3, sentiment: "liked", labels: ["Eat", "Cozy", "Worth the queue"], rank: 4, score: 1540 },
    { placeIndex: 4, sentiment: "liked", labels: ["Friends", "Long hang", "Eat"], rank: 5, score: 1520 },
    { placeIndex: 6, sentiment: "fine", labels: ["Friends", "Quick stop"], rank: 6, score: 1240 },
    { placeIndex: 0, sentiment: "fine", labels: ["Calm", "Walk"], rank: 7, score: 1220 },
    { placeIndex: 13, sentiment: "fine", labels: ["Quick stop", "Weirdly charming"], rank: 8, score: 1200 },
    { placeIndex: 11, sentiment: "fine", labels: ["Luxe", "Once was enough"], rank: 9, score: 1180 },
    { placeIndex: 12, sentiment: "disliked", labels: ["Chaotic", "Once was enough"], rank: 10, score: 920 },
  ],
  "friend-priya": [
    // Viewpoint Collector — loves scenic spots, photography, skylines
    { placeIndex: 5, sentiment: "liked", labels: ["Iconic", "Scenic", "Screenshot-worthy"], rank: 1, score: 1620 },
    { placeIndex: 4, sentiment: "liked", labels: ["Scenic", "Take photos", "Long hang"], rank: 2, score: 1590 },
    { placeIndex: 11, sentiment: "liked", labels: ["Screenshot-worthy", "Scenic", "Luxe"], rank: 3, score: 1565 },
    { placeIndex: 9, sentiment: "liked", labels: ["Scenic", "Main character walk", "Take photos"], rank: 4, score: 1540 },
    { placeIndex: 0, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 5, score: 1520 },
    { placeIndex: 8, sentiment: "liked", labels: ["Screenshot-worthy", "Surprisingly elite"], rank: 6, score: 1500 },
    { placeIndex: 2, sentiment: "liked", labels: ["Learn", "Screenshot-worthy", "Calm"], rank: 7, score: 1485 },
    { placeIndex: 6, sentiment: "fine", labels: ["Take photos", "Weirdly charming"], rank: 8, score: 1235 },
    { placeIndex: 1, sentiment: "fine", labels: ["Local favorite", "Quick stop"], rank: 9, score: 1210 },
    { placeIndex: 12, sentiment: "fine", labels: ["Iconic", "Once was enough"], rank: 10, score: 1195 },
  ],
};

// Bump this when seed data changes to force re-seed on next load
export const SEED_VERSION = 3;

export function createSeedState(): AppState {
  const now = new Date().toISOString();
  const places: Record<string, Place> = {};
  const ratings: Record<string, UserPlaceRating> = {};

  seedPlaces.forEach((sp, i) => {
    const placeId = `place-seed-${i + 1}`;
    const ratingId = `rating-seed-${i + 1}`;

    places[placeId] = {
      id: placeId,
      source: "seed",
      name: sp.name,
      lat: sp.lat,
      lng: sp.lng,
      countryCode: "SGP",
      city: "Singapore",
      category: sp.category,
      neighborhood: sp.neighborhood,
      createdAt: now,
    };

    ratings[ratingId] = {
      id: ratingId,
      userId: CURRENT_USER_ID,
      placeId,
      city: "Singapore",
      sentiment: sp.sentiment,
      score: sp.score,
      rank: sp.rank,
      details: {
        companions: [],
        labels: sp.labels,
        customLabels: [],
        visitDate: "2026-03-01",
        photos: [],
      },
      isPublic: true,
      createdAt: now,
      updatedAt: now,
    };
  });

  const users: Record<string, UserProfile | FriendProfile> = {
    [CURRENT_USER_ID]: currentUser,
  };
  friends.forEach((f) => {
    users[f.id] = f;
  });

  // Add friend ratings (they rate the same seed places)
  for (const [friendId, friendRats] of Object.entries(friendRatings)) {
    friendRats.forEach((fr, i) => {
      const placeId = `place-seed-${fr.placeIndex + 1}`;
      const ratingId = `rating-${friendId}-${i + 1}`;
      ratings[ratingId] = {
        id: ratingId,
        userId: friendId,
        placeId,
        city: "Singapore",
        sentiment: fr.sentiment,
        score: fr.score,
        rank: fr.rank,
        details: {
          companions: [],
          labels: fr.labels,
          customLabels: [],
          visitDate: "2026-02-15",
          photos: [],
        },
        isPublic: true,
        createdAt: now,
        updatedAt: now,
      };
    });
  }

  return {
    version: 1,
    currentUserId: CURRENT_USER_ID,
    users,
    places,
    ratings,
    comparisons: {},
  };
}
