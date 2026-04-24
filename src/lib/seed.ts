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

// Bump this when seed data changes to force re-seed on next load
export const SEED_VERSION = 2;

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

  return {
    version: 1,
    currentUserId: CURRENT_USER_ID,
    users,
    places,
    ratings,
    comparisons: {},
  };
}
