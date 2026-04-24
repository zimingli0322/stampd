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

/* ─── 50 Singapore Places ─── */

type SeedPlace = {
  name: string;
  category: string;
  lat: number;
  lng: number;
  neighborhood: string;
};

const seedPlaces: SeedPlace[] = [
  // Central
  { name: "Fort Canning Park", category: "park", lat: 1.2947, lng: 103.8462, neighborhood: "River Valley" },
  { name: "Chinatown Complex", category: "hawker centre", lat: 1.2833, lng: 103.8441, neighborhood: "Chinatown" },
  { name: "National Gallery Singapore", category: "museum", lat: 1.2903, lng: 103.8515, neighborhood: "Downtown Core" },
  { name: "Tiong Bahru Bakery", category: "cafe", lat: 1.2847, lng: 103.8318, neighborhood: "Tiong Bahru" },
  { name: "East Coast Park", category: "park", lat: 1.3008, lng: 103.9122, neighborhood: "East Coast" },
  { name: "Gardens by the Bay", category: "attraction", lat: 1.2816, lng: 103.8636, neighborhood: "Marina Bay" },
  { name: "Haji Lane", category: "street", lat: 1.3016, lng: 103.8594, neighborhood: "Kampong Glam" },
  { name: "Maxwell Food Centre", category: "hawker centre", lat: 1.2804, lng: 103.8448, neighborhood: "Chinatown" },
  { name: "Jewel Changi Airport", category: "mall", lat: 1.3604, lng: 103.9893, neighborhood: "Changi" },
  { name: "Esplanade", category: "arts", lat: 1.2899, lng: 103.8557, neighborhood: "Downtown Core" },
  // More Central
  { name: "Lau Pa Sat", category: "food court", lat: 1.2806, lng: 103.8505, neighborhood: "Downtown Core" },
  { name: "Marina Bay Sands", category: "hotel", lat: 1.2834, lng: 103.8607, neighborhood: "Marina Bay" },
  { name: "Orchard Road", category: "shopping", lat: 1.3043, lng: 103.8318, neighborhood: "Orchard" },
  { name: "Bugis Street", category: "market", lat: 1.2994, lng: 103.8554, neighborhood: "Bugis" },
  { name: "Ann Siang Hill", category: "street", lat: 1.2817, lng: 103.8455, neighborhood: "Chinatown" },
  { name: "Chijmes", category: "dining", lat: 1.2955, lng: 103.8521, neighborhood: "Downtown Core" },
  { name: "Singapore Botanic Gardens", category: "park", lat: 1.3138, lng: 103.8159, neighborhood: "Tanglin" },
  { name: "Raffles Hotel", category: "hotel", lat: 1.2951, lng: 103.8548, neighborhood: "Downtown Core" },
  { name: "Clarke Quay", category: "nightlife", lat: 1.2907, lng: 103.8464, neighborhood: "River Valley" },
  { name: "Telok Ayer Street", category: "street", lat: 1.2815, lng: 103.8481, neighborhood: "Chinatown" },
  // East
  { name: "Katong Laksa", category: "hawker centre", lat: 1.3049, lng: 103.9050, neighborhood: "Katong" },
  { name: "Joo Chiat Road", category: "street", lat: 1.3130, lng: 103.9020, neighborhood: "Joo Chiat" },
  { name: "Changi Beach Park", category: "park", lat: 1.3911, lng: 103.9914, neighborhood: "Changi" },
  { name: "Bedok Interchange Hawker Centre", category: "hawker centre", lat: 1.3240, lng: 103.9301, neighborhood: "Bedok" },
  { name: "Tampines Hub", category: "community", lat: 1.3534, lng: 103.9454, neighborhood: "Tampines" },
  { name: "Pasir Ris Park", category: "park", lat: 1.3815, lng: 103.9502, neighborhood: "Pasir Ris" },
  { name: "Old Airport Road Food Centre", category: "hawker centre", lat: 1.3107, lng: 103.8831, neighborhood: "Geylang" },
  // West
  { name: "Holland Village", category: "dining", lat: 1.3110, lng: 103.7960, neighborhood: "Holland Village" },
  { name: "Jurong Lake Gardens", category: "park", lat: 1.3389, lng: 103.7295, neighborhood: "Jurong" },
  { name: "NUS University Town", category: "campus", lat: 1.3052, lng: 103.7727, neighborhood: "Clementi" },
  { name: "Bukit Timah Nature Reserve", category: "park", lat: 1.3547, lng: 103.7760, neighborhood: "Bukit Timah" },
  { name: "Dempsey Hill", category: "dining", lat: 1.3056, lng: 103.8117, neighborhood: "Tanglin" },
  { name: "Queenstown Library", category: "library", lat: 1.2983, lng: 103.8020, neighborhood: "Queenstown" },
  { name: "Labrador Nature Reserve", category: "park", lat: 1.2655, lng: 103.8020, neighborhood: "Labrador" },
  // North
  { name: "Ang Mo Kio Hub", category: "mall", lat: 1.3699, lng: 103.8484, neighborhood: "Ang Mo Kio" },
  { name: "Bishan-Ang Mo Kio Park", category: "park", lat: 1.3618, lng: 103.8466, neighborhood: "Bishan" },
  { name: "Yishun Park Hawker Centre", category: "hawker centre", lat: 1.4290, lng: 103.8352, neighborhood: "Yishun" },
  { name: "Woodlands Waterfront", category: "park", lat: 1.4485, lng: 103.7693, neighborhood: "Woodlands" },
  { name: "Sembawang Hot Spring Park", category: "park", lat: 1.4269, lng: 103.8203, neighborhood: "Sembawang" },
  { name: "Springleaf Nature Park", category: "park", lat: 1.3988, lng: 103.8183, neighborhood: "Upper Thomson" },
  // Northeast
  { name: "Serangoon Gardens", category: "dining", lat: 1.3626, lng: 103.8660, neighborhood: "Serangoon" },
  { name: "Chomp Chomp Food Centre", category: "hawker centre", lat: 1.3632, lng: 103.8670, neighborhood: "Serangoon" },
  { name: "Punggol Waterway Park", category: "park", lat: 1.4077, lng: 103.9022, neighborhood: "Punggol" },
  { name: "Coney Island", category: "park", lat: 1.4116, lng: 103.9198, neighborhood: "Punggol" },
  { name: "Sengkang Riverside Park", category: "park", lat: 1.3916, lng: 103.8956, neighborhood: "Sengkang" },
  // More diverse spots
  { name: "Tanjong Pagar Centre", category: "dining", lat: 1.2760, lng: 103.8462, neighborhood: "Tanjong Pagar" },
  { name: "Kampong Glam Cafe", category: "cafe", lat: 1.3027, lng: 103.8601, neighborhood: "Kampong Glam" },
  { name: "Henderson Waves", category: "attraction", lat: 1.2764, lng: 103.8189, neighborhood: "Bukit Merah" },
  { name: "MacRitchie Reservoir", category: "park", lat: 1.3435, lng: 103.8339, neighborhood: "Bishan" },
  { name: "Sentosa Siloso Beach", category: "beach", lat: 1.2540, lng: 103.8110, neighborhood: "Sentosa" },
];

/* ─── Rating data per user ─── */

type UserSeedRating = {
  placeIndex: number;
  sentiment: Sentiment;
  labels: string[];
  rank: number;
  score: number;
};

// Will — Hidden-Gem Maximalist: loves parks, hidden streets, local favorites; lukewarm on tourist traps
const willRatings: UserSeedRating[] = [
  { placeIndex: 0, sentiment: "liked", labels: ["Main character walk", "Calm", "Solo wander"], rank: 1, score: 1650 },
  { placeIndex: 1, sentiment: "liked", labels: ["Local favorite", "Eat", "Hidden gem"], rank: 2, score: 1635 },
  { placeIndex: 2, sentiment: "liked", labels: ["Learn", "Calm", "Screenshot-worthy"], rank: 3, score: 1620 },
  { placeIndex: 3, sentiment: "liked", labels: ["Cozy", "Worth the queue", "Long hang"], rank: 4, score: 1605 },
  { placeIndex: 4, sentiment: "liked", labels: ["Solo wander", "Long hang", "Friends"], rank: 5, score: 1590 },
  { placeIndex: 14, sentiment: "liked", labels: ["Hidden gem", "Solo wander", "Weirdly charming"], rank: 6, score: 1575 },
  { placeIndex: 19, sentiment: "liked", labels: ["Hidden gem", "Calm", "Walk"], rank: 7, score: 1560 },
  { placeIndex: 5, sentiment: "liked", labels: ["Iconic", "Screenshot-worthy", "First-time visitor"], rank: 8, score: 1545 },
  { placeIndex: 6, sentiment: "liked", labels: ["Weirdly charming", "Take photos", "Friends"], rank: 9, score: 1535 },
  { placeIndex: 7, sentiment: "liked", labels: ["Local favorite", "Worth the queue", "Eat"], rank: 10, score: 1525 },
  { placeIndex: 16, sentiment: "liked", labels: ["Calm", "Main character walk", "Solo wander"], rank: 11, score: 1515 },
  { placeIndex: 30, sentiment: "liked", labels: ["Hidden gem", "Walk", "Calm"], rank: 12, score: 1505 },
  { placeIndex: 33, sentiment: "liked", labels: ["Hidden gem", "Calm", "Solo wander"], rank: 13, score: 1498 },
  { placeIndex: 39, sentiment: "liked", labels: ["Hidden gem", "Walk", "Calm"], rank: 14, score: 1490 },
  { placeIndex: 47, sentiment: "liked", labels: ["Main character walk", "Scenic", "Screenshot-worthy"], rank: 15, score: 1482 },
  { placeIndex: 48, sentiment: "liked", labels: ["Solo wander", "Walk", "Calm"], rank: 16, score: 1475 },
  { placeIndex: 21, sentiment: "liked", labels: ["Weirdly charming", "Walk", "Take photos"], rank: 17, score: 1468 },
  { placeIndex: 43, sentiment: "liked", labels: ["Hidden gem", "Walk", "Solo wander"], rank: 18, score: 1462 },
  { placeIndex: 22, sentiment: "liked", labels: ["Calm", "Solo wander", "Long hang"], rank: 19, score: 1455 },
  { placeIndex: 35, sentiment: "liked", labels: ["Calm", "Walk", "Friends"], rank: 20, score: 1450 },
  { placeIndex: 38, sentiment: "liked", labels: ["Weirdly charming", "Hidden gem", "Walk"], rank: 21, score: 1445 },
  { placeIndex: 44, sentiment: "liked", labels: ["Walk", "Calm", "Solo wander"], rank: 22, score: 1440 },
  { placeIndex: 9, sentiment: "liked", labels: ["Scenic", "Main character walk", "Calm"], rank: 23, score: 1435 },
  { placeIndex: 28, sentiment: "liked", labels: ["Calm", "Walk", "Hidden gem"], rank: 24, score: 1430 },
  { placeIndex: 42, sentiment: "liked", labels: ["Walk", "Scenic", "Solo wander"], rank: 25, score: 1425 },
  { placeIndex: 15, sentiment: "fine", labels: ["Friends", "Eat", "Date spot"], rank: 26, score: 1260 },
  { placeIndex: 27, sentiment: "fine", labels: ["Friends", "Eat", "Long hang"], rank: 27, score: 1255 },
  { placeIndex: 31, sentiment: "fine", labels: ["Eat", "Luxe", "Date spot"], rank: 28, score: 1250 },
  { placeIndex: 20, sentiment: "fine", labels: ["Local favorite", "Eat", "Quick stop"], rank: 29, score: 1245 },
  { placeIndex: 26, sentiment: "fine", labels: ["Local favorite", "Eat", "Worth the queue"], rank: 30, score: 1240 },
  { placeIndex: 40, sentiment: "fine", labels: ["Friends", "Eat", "Long hang"], rank: 31, score: 1235 },
  { placeIndex: 41, sentiment: "fine", labels: ["Eat", "Late night", "Local favorite"], rank: 32, score: 1230 },
  { placeIndex: 45, sentiment: "fine", labels: ["Eat", "Friends", "Quick stop"], rank: 33, score: 1225 },
  { placeIndex: 10, sentiment: "fine", labels: ["Tourist classic", "Chaotic", "Late night"], rank: 34, score: 1220 },
  { placeIndex: 29, sentiment: "fine", labels: ["Walk", "Quick stop", "Friends"], rank: 35, score: 1215 },
  { placeIndex: 32, sentiment: "fine", labels: ["Calm", "Quick stop", "Solo wander"], rank: 36, score: 1210 },
  { placeIndex: 23, sentiment: "fine", labels: ["Eat", "Quick stop", "Local favorite"], rank: 37, score: 1205 },
  { placeIndex: 36, sentiment: "fine", labels: ["Eat", "Quick stop", "Local favorite"], rank: 38, score: 1200 },
  { placeIndex: 25, sentiment: "fine", labels: ["Walk", "Calm", "Quick stop"], rank: 39, score: 1195 },
  { placeIndex: 37, sentiment: "fine", labels: ["Walk", "Scenic", "Quick stop"], rank: 40, score: 1190 },
  { placeIndex: 11, sentiment: "fine", labels: ["Iconic", "Screenshot-worthy", "Luxe"], rank: 41, score: 1185 },
  { placeIndex: 17, sentiment: "fine", labels: ["Tourist classic", "Iconic", "Luxe"], rank: 42, score: 1180 },
  { placeIndex: 34, sentiment: "fine", labels: ["Quick stop", "Chaotic"], rank: 43, score: 1175 },
  { placeIndex: 46, sentiment: "fine", labels: ["Friends", "Cozy", "Quick stop"], rank: 44, score: 1170 },
  { placeIndex: 24, sentiment: "fine", labels: ["Quick stop", "Friends"], rank: 45, score: 1165 },
  { placeIndex: 8, sentiment: "fine", labels: ["Screenshot-worthy", "First-time visitor", "Surprisingly elite"], rank: 46, score: 1160 },
  { placeIndex: 12, sentiment: "fine", labels: ["Iconic", "Chaotic", "Once was enough"], rank: 47, score: 1155 },
  { placeIndex: 13, sentiment: "fine", labels: ["Chaotic", "Quick stop", "Weirdly charming"], rank: 48, score: 1150 },
  { placeIndex: 18, sentiment: "fine", labels: ["Late night", "Chaotic", "Once was enough"], rank: 49, score: 1145 },
  { placeIndex: 49, sentiment: "fine", labels: ["Tourist classic", "Friends", "Once was enough"], rank: 50, score: 1140 },
];

// Maya — Cafe Cartographer: loves cafes, cozy spots, calm vibes; dislikes noisy/chaotic
const mayaRatings: UserSeedRating[] = [
  { placeIndex: 3, sentiment: "liked", labels: ["Cozy", "Work session", "Long hang"], rank: 1, score: 1650 },
  { placeIndex: 46, sentiment: "liked", labels: ["Cozy", "Friends", "Long hang"], rank: 2, score: 1635 },
  { placeIndex: 0, sentiment: "liked", labels: ["Calm", "Solo wander", "Main character walk"], rank: 3, score: 1620 },
  { placeIndex: 2, sentiment: "liked", labels: ["Learn", "Calm", "Long hang"], rank: 4, score: 1605 },
  { placeIndex: 16, sentiment: "liked", labels: ["Calm", "Walk", "Solo wander"], rank: 5, score: 1590 },
  { placeIndex: 27, sentiment: "liked", labels: ["Cozy", "Friends", "Eat"], rank: 6, score: 1580 },
  { placeIndex: 31, sentiment: "liked", labels: ["Cozy", "Date spot", "Long hang"], rank: 7, score: 1570 },
  { placeIndex: 14, sentiment: "liked", labels: ["Cozy", "Calm", "Hidden gem"], rank: 8, score: 1560 },
  { placeIndex: 6, sentiment: "liked", labels: ["Weirdly charming", "Take photos", "Cozy"], rank: 9, score: 1550 },
  { placeIndex: 4, sentiment: "liked", labels: ["Long hang", "Calm", "Friends"], rank: 10, score: 1540 },
  { placeIndex: 9, sentiment: "liked", labels: ["Calm", "Scenic", "Solo wander"], rank: 11, score: 1530 },
  { placeIndex: 32, sentiment: "liked", labels: ["Calm", "Solo wander", "Work session"], rank: 12, score: 1523 },
  { placeIndex: 30, sentiment: "liked", labels: ["Calm", "Walk", "Solo wander"], rank: 13, score: 1516 },
  { placeIndex: 39, sentiment: "liked", labels: ["Calm", "Walk", "Hidden gem"], rank: 14, score: 1510 },
  { placeIndex: 19, sentiment: "liked", labels: ["Calm", "Cozy", "Walk"], rank: 15, score: 1504 },
  { placeIndex: 33, sentiment: "liked", labels: ["Calm", "Walk", "Solo wander"], rank: 16, score: 1498 },
  { placeIndex: 48, sentiment: "liked", labels: ["Calm", "Walk", "Solo wander"], rank: 17, score: 1492 },
  { placeIndex: 21, sentiment: "liked", labels: ["Walk", "Take photos", "Cozy"], rank: 18, score: 1486 },
  { placeIndex: 28, sentiment: "liked", labels: ["Calm", "Walk", "Long hang"], rank: 19, score: 1480 },
  { placeIndex: 35, sentiment: "liked", labels: ["Calm", "Walk", "Friends"], rank: 20, score: 1475 },
  { placeIndex: 15, sentiment: "fine", labels: ["Date spot", "Eat", "Friends"], rank: 21, score: 1265 },
  { placeIndex: 47, sentiment: "fine", labels: ["Walk", "Scenic", "Quick stop"], rank: 22, score: 1258 },
  { placeIndex: 22, sentiment: "fine", labels: ["Calm", "Walk", "Quick stop"], rank: 23, score: 1252 },
  { placeIndex: 5, sentiment: "fine", labels: ["Scenic", "Screenshot-worthy", "Quick stop"], rank: 24, score: 1246 },
  { placeIndex: 43, sentiment: "fine", labels: ["Walk", "Calm", "Quick stop"], rank: 25, score: 1240 },
  { placeIndex: 44, sentiment: "fine", labels: ["Walk", "Calm", "Quick stop"], rank: 26, score: 1235 },
  { placeIndex: 40, sentiment: "fine", labels: ["Eat", "Friends", "Quick stop"], rank: 27, score: 1230 },
  { placeIndex: 7, sentiment: "fine", labels: ["Eat", "Quick stop", "Local favorite"], rank: 28, score: 1225 },
  { placeIndex: 20, sentiment: "fine", labels: ["Eat", "Quick stop", "Local favorite"], rank: 29, score: 1220 },
  { placeIndex: 25, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 30, score: 1215 },
  { placeIndex: 29, sentiment: "fine", labels: ["Quick stop", "Walk"], rank: 31, score: 1210 },
  { placeIndex: 42, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 32, score: 1205 },
  { placeIndex: 38, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 33, score: 1200 },
  { placeIndex: 17, sentiment: "fine", labels: ["Tourist classic", "Iconic", "Quick stop"], rank: 34, score: 1195 },
  { placeIndex: 45, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 35, score: 1192 },
  { placeIndex: 1, sentiment: "fine", labels: ["Eat", "Chaotic", "Quick stop"], rank: 36, score: 1188 },
  { placeIndex: 26, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 37, score: 1184 },
  { placeIndex: 36, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 38, score: 1180 },
  { placeIndex: 23, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 39, score: 1176 },
  { placeIndex: 37, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 40, score: 1172 },
  { placeIndex: 8, sentiment: "fine", labels: ["Screenshot-worthy", "Quick stop"], rank: 41, score: 1168 },
  { placeIndex: 34, sentiment: "fine", labels: ["Quick stop"], rank: 42, score: 1164 },
  { placeIndex: 24, sentiment: "fine", labels: ["Quick stop"], rank: 43, score: 1160 },
  { placeIndex: 11, sentiment: "fine", labels: ["Tourist classic", "Luxe"], rank: 44, score: 1156 },
  { placeIndex: 49, sentiment: "fine", labels: ["Tourist classic", "Once was enough"], rank: 45, score: 1152 },
  { placeIndex: 12, sentiment: "disliked", labels: ["Chaotic", "Once was enough"], rank: 46, score: 950 },
  { placeIndex: 10, sentiment: "disliked", labels: ["Chaotic", "Loud"], rank: 47, score: 935 },
  { placeIndex: 13, sentiment: "disliked", labels: ["Chaotic", "Quick stop"], rank: 48, score: 920 },
  { placeIndex: 18, sentiment: "disliked", labels: ["Chaotic", "Late night", "Once was enough"], rank: 49, score: 905 },
  { placeIndex: 41, sentiment: "disliked", labels: ["Chaotic", "Late night"], rank: 50, score: 890 },
];

// Jun — Hawker Loyalist: loves hawker centres, food; dislikes fancy/commercial places
const junRatings: UserSeedRating[] = [
  { placeIndex: 1, sentiment: "liked", labels: ["Local favorite", "Eat", "Worth the queue"], rank: 1, score: 1655 },
  { placeIndex: 7, sentiment: "liked", labels: ["Local favorite", "Eat", "Worth the queue"], rank: 2, score: 1640 },
  { placeIndex: 26, sentiment: "liked", labels: ["Eat", "Local favorite", "Worth the queue"], rank: 3, score: 1625 },
  { placeIndex: 41, sentiment: "liked", labels: ["Eat", "Late night", "Local favorite"], rank: 4, score: 1612 },
  { placeIndex: 20, sentiment: "liked", labels: ["Eat", "Local favorite", "Hidden gem"], rank: 5, score: 1600 },
  { placeIndex: 10, sentiment: "liked", labels: ["Eat", "Late night", "Local favorite"], rank: 6, score: 1588 },
  { placeIndex: 23, sentiment: "liked", labels: ["Eat", "Local favorite", "Quick stop"], rank: 7, score: 1576 },
  { placeIndex: 36, sentiment: "liked", labels: ["Eat", "Local favorite", "Quick stop"], rank: 8, score: 1565 },
  { placeIndex: 3, sentiment: "liked", labels: ["Eat", "Cozy", "Worth the queue"], rank: 9, score: 1555 },
  { placeIndex: 40, sentiment: "liked", labels: ["Eat", "Friends", "Local favorite"], rank: 10, score: 1545 },
  { placeIndex: 45, sentiment: "liked", labels: ["Eat", "Friends", "Local favorite"], rank: 11, score: 1535 },
  { placeIndex: 4, sentiment: "liked", labels: ["Friends", "Long hang", "Eat"], rank: 12, score: 1528 },
  { placeIndex: 27, sentiment: "liked", labels: ["Eat", "Friends", "Long hang"], rank: 13, score: 1521 },
  { placeIndex: 15, sentiment: "liked", labels: ["Eat", "Friends", "Date spot"], rank: 14, score: 1514 },
  { placeIndex: 6, sentiment: "fine", labels: ["Friends", "Quick stop"], rank: 15, score: 1265 },
  { placeIndex: 0, sentiment: "fine", labels: ["Calm", "Walk"], rank: 16, score: 1258 },
  { placeIndex: 19, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 17, score: 1252 },
  { placeIndex: 14, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 18, score: 1246 },
  { placeIndex: 21, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 19, score: 1240 },
  { placeIndex: 22, sentiment: "fine", labels: ["Walk", "Calm"], rank: 20, score: 1235 },
  { placeIndex: 9, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 21, score: 1230 },
  { placeIndex: 35, sentiment: "fine", labels: ["Walk", "Friends"], rank: 22, score: 1225 },
  { placeIndex: 28, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 23, score: 1220 },
  { placeIndex: 29, sentiment: "fine", labels: ["Quick stop"], rank: 24, score: 1215 },
  { placeIndex: 42, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 25, score: 1210 },
  { placeIndex: 48, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 26, score: 1205 },
  { placeIndex: 44, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 27, score: 1200 },
  { placeIndex: 30, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 28, score: 1196 },
  { placeIndex: 43, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 29, score: 1192 },
  { placeIndex: 16, sentiment: "fine", labels: ["Walk", "Calm"], rank: 30, score: 1188 },
  { placeIndex: 38, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 31, score: 1184 },
  { placeIndex: 39, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 32, score: 1180 },
  { placeIndex: 37, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 33, score: 1176 },
  { placeIndex: 25, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 34, score: 1172 },
  { placeIndex: 33, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 35, score: 1168 },
  { placeIndex: 2, sentiment: "fine", labels: ["Learn", "Quick stop"], rank: 36, score: 1164 },
  { placeIndex: 47, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 37, score: 1160 },
  { placeIndex: 46, sentiment: "fine", labels: ["Quick stop"], rank: 38, score: 1156 },
  { placeIndex: 5, sentiment: "fine", labels: ["Tourist classic", "Quick stop"], rank: 39, score: 1152 },
  { placeIndex: 34, sentiment: "fine", labels: ["Quick stop"], rank: 40, score: 1148 },
  { placeIndex: 32, sentiment: "fine", labels: ["Quick stop"], rank: 41, score: 1144 },
  { placeIndex: 24, sentiment: "fine", labels: ["Quick stop"], rank: 42, score: 1140 },
  { placeIndex: 13, sentiment: "fine", labels: ["Quick stop", "Weirdly charming"], rank: 43, score: 1136 },
  { placeIndex: 49, sentiment: "fine", labels: ["Tourist classic", "Once was enough"], rank: 44, score: 1132 },
  { placeIndex: 17, sentiment: "fine", labels: ["Tourist classic", "Luxe"], rank: 45, score: 1128 },
  { placeIndex: 11, sentiment: "disliked", labels: ["Luxe", "Once was enough"], rank: 46, score: 950 },
  { placeIndex: 12, sentiment: "disliked", labels: ["Chaotic", "Once was enough"], rank: 47, score: 935 },
  { placeIndex: 8, sentiment: "disliked", labels: ["Tourist classic", "Once was enough"], rank: 48, score: 920 },
  { placeIndex: 31, sentiment: "disliked", labels: ["Luxe", "Once was enough"], rank: 49, score: 908 },
  { placeIndex: 18, sentiment: "disliked", labels: ["Chaotic", "Late night"], rank: 50, score: 895 },
];

// Priya — Viewpoint Collector: loves scenic spots, parks, viewpoints; dislikes underground/noisy
const priyaRatings: UserSeedRating[] = [
  { placeIndex: 5, sentiment: "liked", labels: ["Iconic", "Scenic", "Screenshot-worthy"], rank: 1, score: 1655 },
  { placeIndex: 47, sentiment: "liked", labels: ["Scenic", "Main character walk", "Screenshot-worthy"], rank: 2, score: 1640 },
  { placeIndex: 4, sentiment: "liked", labels: ["Scenic", "Take photos", "Long hang"], rank: 3, score: 1625 },
  { placeIndex: 11, sentiment: "liked", labels: ["Screenshot-worthy", "Scenic", "Luxe"], rank: 4, score: 1610 },
  { placeIndex: 9, sentiment: "liked", labels: ["Scenic", "Main character walk", "Take photos"], rank: 5, score: 1598 },
  { placeIndex: 0, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 6, score: 1586 },
  { placeIndex: 37, sentiment: "liked", labels: ["Scenic", "Walk", "Take photos"], rank: 7, score: 1575 },
  { placeIndex: 8, sentiment: "liked", labels: ["Screenshot-worthy", "Surprisingly elite"], rank: 8, score: 1565 },
  { placeIndex: 22, sentiment: "liked", labels: ["Scenic", "Calm", "Walk"], rank: 9, score: 1556 },
  { placeIndex: 16, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 10, score: 1548 },
  { placeIndex: 42, sentiment: "liked", labels: ["Scenic", "Walk", "Take photos"], rank: 11, score: 1540 },
  { placeIndex: 30, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 12, score: 1533 },
  { placeIndex: 35, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 13, score: 1526 },
  { placeIndex: 43, sentiment: "liked", labels: ["Walk", "Scenic", "Take photos"], rank: 14, score: 1519 },
  { placeIndex: 48, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 15, score: 1513 },
  { placeIndex: 33, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 16, score: 1507 },
  { placeIndex: 28, sentiment: "liked", labels: ["Walk", "Scenic", "Long hang"], rank: 17, score: 1501 },
  { placeIndex: 38, sentiment: "liked", labels: ["Walk", "Scenic", "Hidden gem"], rank: 18, score: 1496 },
  { placeIndex: 25, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 19, score: 1491 },
  { placeIndex: 44, sentiment: "liked", labels: ["Walk", "Scenic", "Calm"], rank: 20, score: 1486 },
  { placeIndex: 49, sentiment: "liked", labels: ["Scenic", "Friends", "Take photos"], rank: 21, score: 1480 },
  { placeIndex: 39, sentiment: "liked", labels: ["Walk", "Calm", "Hidden gem"], rank: 22, score: 1475 },
  { placeIndex: 2, sentiment: "liked", labels: ["Learn", "Screenshot-worthy", "Calm"], rank: 23, score: 1470 },
  { placeIndex: 6, sentiment: "fine", labels: ["Take photos", "Weirdly charming"], rank: 24, score: 1262 },
  { placeIndex: 21, sentiment: "fine", labels: ["Walk", "Take photos"], rank: 25, score: 1256 },
  { placeIndex: 14, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 26, score: 1250 },
  { placeIndex: 19, sentiment: "fine", labels: ["Walk", "Quick stop"], rank: 27, score: 1245 },
  { placeIndex: 15, sentiment: "fine", labels: ["Eat", "Friends"], rank: 28, score: 1240 },
  { placeIndex: 17, sentiment: "fine", labels: ["Iconic", "Screenshot-worthy"], rank: 29, score: 1235 },
  { placeIndex: 3, sentiment: "fine", labels: ["Cozy", "Quick stop"], rank: 30, score: 1230 },
  { placeIndex: 27, sentiment: "fine", labels: ["Eat", "Friends"], rank: 31, score: 1225 },
  { placeIndex: 31, sentiment: "fine", labels: ["Eat", "Friends"], rank: 32, score: 1220 },
  { placeIndex: 40, sentiment: "fine", labels: ["Eat", "Friends"], rank: 33, score: 1215 },
  { placeIndex: 7, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 34, score: 1210 },
  { placeIndex: 46, sentiment: "fine", labels: ["Quick stop", "Friends"], rank: 35, score: 1206 },
  { placeIndex: 45, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 36, score: 1202 },
  { placeIndex: 20, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 37, score: 1198 },
  { placeIndex: 29, sentiment: "fine", labels: ["Quick stop"], rank: 38, score: 1194 },
  { placeIndex: 36, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 39, score: 1190 },
  { placeIndex: 23, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 40, score: 1186 },
  { placeIndex: 34, sentiment: "fine", labels: ["Quick stop"], rank: 41, score: 1182 },
  { placeIndex: 24, sentiment: "fine", labels: ["Quick stop"], rank: 42, score: 1178 },
  { placeIndex: 32, sentiment: "fine", labels: ["Quick stop", "Calm"], rank: 43, score: 1174 },
  { placeIndex: 26, sentiment: "fine", labels: ["Eat", "Quick stop"], rank: 44, score: 1170 },
  { placeIndex: 1, sentiment: "fine", labels: ["Local favorite", "Quick stop"], rank: 45, score: 1166 },
  { placeIndex: 12, sentiment: "fine", labels: ["Iconic", "Once was enough"], rank: 46, score: 1162 },
  { placeIndex: 10, sentiment: "disliked", labels: ["Chaotic", "Once was enough"], rank: 47, score: 945 },
  { placeIndex: 13, sentiment: "disliked", labels: ["Chaotic", "Once was enough"], rank: 48, score: 930 },
  { placeIndex: 41, sentiment: "disliked", labels: ["Chaotic", "Late night"], rank: 49, score: 918 },
  { placeIndex: 18, sentiment: "disliked", labels: ["Chaotic", "Late night"], rank: 50, score: 905 },
];

const allUserRatings: Record<string, UserSeedRating[]> = {
  [CURRENT_USER_ID]: willRatings,
  "friend-maya": mayaRatings,
  "friend-jun": junRatings,
  "friend-priya": priyaRatings,
};

// Bump this when seed data changes to force re-seed on next load
export const SEED_VERSION = 4;

export function createSeedState(): AppState {
  const now = new Date().toISOString();
  const places: Record<string, Place> = {};
  const ratings: Record<string, UserPlaceRating> = {};

  // Create all 50 places
  seedPlaces.forEach((sp, i) => {
    const placeId = `place-seed-${i + 1}`;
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
  });

  // Create ratings for all users
  for (const [userId, userRats] of Object.entries(allUserRatings)) {
    userRats.forEach((ur, i) => {
      const placeId = `place-seed-${ur.placeIndex + 1}`;
      const ratingId = `rating-${userId}-${i + 1}`;
      ratings[ratingId] = {
        id: ratingId,
        userId,
        placeId,
        city: "Singapore",
        sentiment: ur.sentiment,
        score: ur.score,
        rank: ur.rank,
        details: {
          companions: [],
          labels: ur.labels,
          customLabels: [],
          visitDate: userId === CURRENT_USER_ID ? "2026-03-01" : "2026-02-15",
          photos: [],
        },
        isPublic: true,
        createdAt: now,
        updatedAt: now,
      };
    });
  }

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
