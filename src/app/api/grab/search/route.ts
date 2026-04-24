import { NextRequest, NextResponse } from "next/server";
import type { SearchPlaceResult } from "@/lib/types";

export async function GET(request: NextRequest) {
  const apiKey = process.env.GRABMAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GrabMaps API key not configured" },
      { status: 500 }
    );
  }

  const keyword = request.nextUrl.searchParams.get("keyword");
  if (!keyword) {
    return NextResponse.json(
      { error: "keyword parameter is required" },
      { status: 400 }
    );
  }

  const country =
    request.nextUrl.searchParams.get("country") || "SGP";
  const location =
    request.nextUrl.searchParams.get("location") || "1.3521,103.8198";
  const limit = request.nextUrl.searchParams.get("limit") || "10";

  try {
    const params = new URLSearchParams({
      keyword,
      country,
      location,
      limit,
    });

    const upstream = await fetch(
      `https://maps.grab.com/api/v1/maps/poi/v1/search?${params}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `GrabMaps search API returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    const rawPlaces = data?.places || [];

    const results: SearchPlaceResult[] = rawPlaces.map(
      (p: Record<string, unknown>) => ({
        externalId: p.poi_id as string | undefined,
        name: p.name as string,
        formattedAddress: p.formatted_address as string | undefined,
        lat: (p.location as { latitude: number })?.latitude,
        lng: (p.location as { longitude: number })?.longitude,
        category: p.category as string | undefined,
        businessType: p.business_type as string | undefined,
        neighborhood:
          (
            p.administrative_areas as
              | Array<{ type: string; name: string }>
              | undefined
          )?.find((a) => a.type.toLowerCase() === "neighborhood")?.name || undefined,
      })
    );

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json(
      { error: "Failed to search places. Please try again." },
      { status: 502 }
    );
  }
}
