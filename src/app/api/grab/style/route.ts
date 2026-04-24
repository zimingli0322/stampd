import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const apiKey = process.env.GRABMAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GrabMaps API key not configured" },
      { status: 500 }
    );
  }

  const theme =
    request.nextUrl.searchParams.get("theme") || "basic";

  try {
    const upstream = await fetch(
      `https://maps.grab.com/api/style.json?theme=${encodeURIComponent(theme)}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `GrabMaps style API returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const origin = request.nextUrl.origin;
    const raw = await upstream.text();
    const rewritten = raw.replaceAll(
      "https://maps.grab.com/",
      `${origin}/api/grab/tiles/`
    );

    // Remove broken internal-poi source and its layers (502 upstream)
    const style = JSON.parse(rewritten);
    delete style.sources?.internalpoitiles;
    if (Array.isArray(style.layers)) {
      style.layers = style.layers.filter(
        (l: { source?: string }) => l.source !== "internalpoitiles"
      );
    }

    return NextResponse.json(style);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch map style. Please try again." },
      { status: 502 }
    );
  }
}
