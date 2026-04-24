export type Sentiment = "liked" | "fine" | "disliked";

export type PlaceSource = "grabmaps" | "custom" | "seed";

export type Place = {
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

export type VisitDetails = {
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

export type UserPlaceRating = {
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

export type PairwiseComparison = {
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

export type UserProfile = {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  homeCity?: string;
  followingIds: string[];
  createdAt: string;
};

export type FriendProfile = UserProfile & {
  archetype: string;
  seeded: true;
};

export type WrappedSnapshot = {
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

export type AppState = {
  version: 1;
  currentUserId: string;
  users: Record<string, UserProfile | FriendProfile>;
  places: Record<string, Place>;
  ratings: Record<string, UserPlaceRating>;
  comparisons: Record<string, PairwiseComparison>;
};

export type SearchPlaceResult = {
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

export const SENTIMENT_COLORS: Record<Sentiment, string> = {
  liked: "#22c55e",
  fine: "#f59e0b",
  disliked: "#f87171",
};

export const INITIAL_SCORES: Record<Sentiment, number> = {
  liked: 1500,
  fine: 1200,
  disliked: 900,
};

export const LABEL_CATEGORIES = {
  "Good For": [
    "Date spot",
    "Solo wander",
    "Friends",
    "Family",
    "Work session",
    "First-time visitor",
  ],
  Vibe: [
    "Cozy",
    "Chaotic",
    "Calm",
    "Luxe",
    "Weirdly charming",
    "Iconic",
  ],
  Expressive: [
    "Hidden gem",
    "Tourist classic",
    "Local favorite",
    "Screenshot-worthy",
    "Once was enough",
    "Surprisingly elite",
    "Main character walk",
    "Worth the queue",
  ],
  Activity: [
    "Eat",
    "Walk",
    "Take photos",
    "Learn",
    "Long hang",
    "Quick stop",
    "Late night",
  ],
} as const;
