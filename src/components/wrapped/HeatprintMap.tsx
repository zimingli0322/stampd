"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { UserPlaceRating, Place } from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";

type HeatprintPin = {
  rating: UserPlaceRating;
  place: Place;
};

type HeatprintMapProps = {
  pins: HeatprintPin[];
};

export default function HeatprintMap({ pins }: HeatprintMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;

    async function initMap() {
      try {
        const res = await fetch("/api/grab/style?theme=basic");
        if (!res.ok) throw new Error("Failed to load map style");
        const style = await res.json();
        if (cancelled || !containerRef.current) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style,
          center: [103.8198, 1.3521],
          zoom: 11.5,
          attributionControl: false,
        });

        map.addControl(
          new maplibregl.AttributionControl({
            customAttribution: "Grab | OpenStreetMap contributors",
            compact: true,
          }),
          "bottom-right"
        );

        map.on("load", () => {
          if (cancelled) return;
          mapRef.current = map;
          setLoading(false);

          const features = pins.map(({ rating, place }) => ({
            type: "Feature" as const,
            geometry: {
              type: "Point" as const,
              coordinates: [place.lng, place.lat] as [number, number],
            },
            properties: {
              sentiment: rating.sentiment,
              rank: rating.rank ?? 99,
            },
          }));

          map.addSource("heatprint", {
            type: "geojson",
            data: {
              type: "FeatureCollection" as const,
              features,
            },
          });

          // Outer glow layer
          map.addLayer({
            id: "heatprint-glow",
            type: "circle",
            source: "heatprint",
            paint: {
              "circle-radius": [
                "interpolate",
                ["linear"],
                ["get", "rank"],
                1, 35,
                5, 25,
                10, 18,
                15, 14,
              ],
              "circle-color": [
                "match",
                ["get", "sentiment"],
                "liked", SENTIMENT_COLORS.liked,
                "fine", SENTIMENT_COLORS.fine,
                "disliked", SENTIMENT_COLORS.disliked,
                SENTIMENT_COLORS.liked,
              ],
              "circle-opacity": 0.25,
              "circle-blur": 1,
            },
          });

          // Core circles
          map.addLayer({
            id: "heatprint-core",
            type: "circle",
            source: "heatprint",
            paint: {
              "circle-radius": [
                "interpolate",
                ["linear"],
                ["get", "rank"],
                1, 10,
                5, 8,
                10, 6,
                15, 5,
              ],
              "circle-color": [
                "match",
                ["get", "sentiment"],
                "liked", SENTIMENT_COLORS.liked,
                "fine", SENTIMENT_COLORS.fine,
                "disliked", SENTIMENT_COLORS.disliked,
                SENTIMENT_COLORS.liked,
              ],
              "circle-opacity": 0.8,
              "circle-stroke-width": 2,
              "circle-stroke-color": "rgba(255,255,255,0.6)",
            },
          });

          // Fit bounds to show all places
          if (pins.length > 1) {
            const bounds = new maplibregl.LngLatBounds();
            pins.forEach(({ place }) => bounds.extend([place.lng, place.lat]));
            map.fitBounds(bounds, { padding: 60, maxZoom: 13 });
          }
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load map"
          );
          setLoading(false);
        }
      }
    }

    initMap();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div className="w-full h-full bg-neutral-900 flex items-center justify-center rounded-2xl">
        <p className="text-neutral-500 text-sm">Map unavailable</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {loading && (
        <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center z-10 rounded-2xl">
          <div className="w-5 h-5 border-2 border-neutral-700 border-t-white rounded-full animate-spin" />
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
