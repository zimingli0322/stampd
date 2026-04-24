import { NextRequest, NextResponse } from "next/server";

/* Categories worth visiting — everything else is filtered out */
const GOOD_CATEGORIES = [
  "food and beverage", "cafe", "restaurant", "bakery", "coffee",
  "hawker", "food court", "bar", "nightlife", "lounge",
  "hotel", "hostel", "attractions", "parks", "museum",
  "art", "gallery", "temple", "church", "mosque",
  "beach", "waterfront", "garden", "nature", "wildlife",
  "sports and fitness::recreation", "stadium",
  "tourism", "landmark", "monument", "heritage",
];

const BAD_BUSINESS_TYPES = [
  "residential", "commercial building", "industrial",
  "education", "parking", "government",
];

const BAD_CATEGORIES = [
  "residential", "professional services", "financial",
  "healthcare", "essentials", "beauty services",
  "home services", "local services", "it services",
  "general merchandise", "company type", "legal",
  "real estate", "insurance", "automotive",
];

function isInteresting(businessType: string, categories: string[]): boolean {
  const bt = businessType.toLowerCase();
  if (BAD_BUSINESS_TYPES.some((b) => bt.includes(b))) return false;

  const allCats = categories.join(" ").toLowerCase();
  if (BAD_CATEGORIES.some((b) => allCats.includes(b))) return false;

  // Must match at least one good category
  return GOOD_CATEGORIES.some((g) => allCats.includes(g) || bt.includes(g));
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.GRABMAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GrabMaps API key not configured" }, { status: 500 });
  }

  const location = request.nextUrl.searchParams.get("location");
  if (!location) {
    return NextResponse.json({ error: "location parameter is required" }, { status: 400 });
  }

  // Support both nearby and keyword-search modes
  const keyword = request.nextUrl.searchParams.get("keyword");
  const radius = request.nextUrl.searchParams.get("radius") || "2";
  const limit = request.nextUrl.searchParams.get("limit") || "20";

  try {
    let rawPlaces: Record<string, unknown>[] = [];

    if (keyword) {
      // Use search API for better results
      const params = new URLSearchParams({
        keyword,
        country: "SGP",
        location,
        limit,
      });
      const upstream = await fetch(
        `https://maps.grab.com/api/v1/maps/poi/v1/search?${params}`,
        { headers: { Authorization: `Bearer ${apiKey}` } }
      );
      if (!upstream.ok) {
        return NextResponse.json(
          { error: `GrabMaps API returned ${upstream.status}` },
          { status: upstream.status }
        );
      }
      const data = await upstream.json();
      rawPlaces = data?.places || [];
    } else {
      // Nearby mode with filtering
      const params = new URLSearchParams({ location, radius, limit: "50", rankBy: "distance" });
      const upstream = await fetch(
        `https://maps.grab.com/api/v1/maps/place/v2/nearby?${params}`,
        { headers: { Authorization: `Bearer ${apiKey}` } }
      );
      if (!upstream.ok) {
        return NextResponse.json(
          { error: `GrabMaps nearby API returned ${upstream.status}` },
          { status: upstream.status }
        );
      }
      const data = await upstream.json();
      rawPlaces = data?.places || [];
    }

    const results = rawPlaces
      .filter((p) => {
        const bt = (p.business_type as string) ?? "";
        const cats = ((p.categories as Array<{ category_name: string }>) ?? []).map(
          (c) => c.category_name
        );
        // Search results use flat category field
        const flatCat = (p.category as string) ?? "";
        return isInteresting(bt, [...cats, flatCat]);
      })
      .slice(0, parseInt(limit))
      .map((p) => {
        const cats = ((p.categories as Array<{ category_name: string }>) ?? []).map(
          (c) => c.category_name
        );
        return {
          externalId: p.poi_id as string | undefined,
          name: p.name as string,
          formattedAddress: p.formatted_address as string | undefined,
          lat: (p.location as { latitude: number })?.latitude,
          lng: (p.location as { longitude: number })?.longitude,
          category: cats[0] || (p.category as string) || (p.business_type as string) || undefined,
          businessType: p.business_type as string | undefined,
          neighborhood:
            (
              p.administrative_areas as Array<{ type: string; name: string }> | undefined
            )?.find((a) => a.type.toLowerCase() === "neighborhood")?.name || undefined,
        };
      });

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch places. Please try again." },
      { status: 502 }
    );
  }
}
