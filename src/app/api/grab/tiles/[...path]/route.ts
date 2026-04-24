import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const apiKey = process.env.GRABMAPS_API_KEY;
  if (!apiKey) {
    return new NextResponse(null, { status: 500 });
  }

  const { path } = await params;
  const joined = path.join("/");
  // Tile URLs require /api/ prefix — add it if missing (e.g. from cached style)
  const upstream = joined.startsWith("api/")
    ? `https://maps.grab.com/${joined}`
    : `https://maps.grab.com/api/${joined}`;

  try {
    const res = await fetch(upstream, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!res.ok) {
      return new NextResponse(null, { status: res.status });
    }

    const body = await res.arrayBuffer();
    const contentType =
      res.headers.get("content-type") || "application/octet-stream";

    return new NextResponse(body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
