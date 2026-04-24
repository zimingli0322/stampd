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

          const sentimentColor: maplibregl.ExpressionSpecification = [
            "match",
            ["get", "sentiment"],
            "liked", SENTIMENT_COLORS.liked,
            "fine", SENTIMENT_COLORS.fine,
            "disliked", SENTIMENT_COLORS.disliked,
            SENTIMENT_COLORS.liked,
          ];

          map.addSource("heatprint", {
            type: "geojson",
            data: {
              type: "FeatureCollection" as const,
              features,
            },
          });

          // Layer 1: Ambient wash — very large, heavy blur, low opacity
          map.addLayer({
            id: "heatprint-wash",
            type: "circle",
            source: "heatprint",
            paint: {
              "circle-radius": [
                "interpolate", ["linear"], ["get", "rank"],
                1, 80, 5, 65, 10, 50, 15, 40,
              ],
              "circle-color": sentimentColor,
              "circle-opacity": 0.15,
              "circle-blur": 1.8,
            },
          });

          // Layer 2: Outer glow — large, blurred
          map.addLayer({
            id: "heatprint-glow",
            type: "circle",
            source: "heatprint",
            paint: {
              "circle-radius": [
                "interpolate", ["linear"], ["get", "rank"],
                1, 50, 5, 40, 10, 30, 15, 22,
              ],
              "circle-color": sentimentColor,
              "circle-opacity": 0.3,
              "circle-blur": 1.2,
            },
          });

          // Layer 3: Inner glow — medium, slightly blurred
          map.addLayer({
            id: "heatprint-inner",
            type: "circle",
            source: "heatprint",
            paint: {
              "circle-radius": [
                "interpolate", ["linear"], ["get", "rank"],
                1, 25, 5, 18, 10, 13, 15, 10,
              ],
              "circle-color": sentimentColor,
              "circle-opacity": 0.45,
              "circle-blur": 0.6,
            },
          });

          // Layer 4: Core dot — small, crisp, bright
          map.addLayer({
            id: "heatprint-core",
            type: "circle",
            source: "heatprint",
            paint: {
              "circle-radius": [
                "interpolate", ["linear"], ["get", "rank"],
                1, 6, 5, 5, 10, 4, 15, 3,
              ],
              "circle-color": sentimentColor,
              "circle-opacity": 0.9,
              "circle-blur": 0,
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
