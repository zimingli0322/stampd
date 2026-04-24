"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { UserPlaceRating, Place } from "@/lib/types";

type TrailStop = {
  rating: UserPlaceRating;
  place: Place;
};

type TasteTrailMapProps = {
  stops: TrailStop[];
};

const BEARINGS = [-25, 20, -15, 30, -10];
const FLY_DURATION = 2500;
const PAUSE_DURATION = 1200;

export default function TasteTrailMap({ stops }: TasteTrailMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [currentStop, setCurrentStop] = useState(-1);
  const hasPlayedRef = useRef(false);
  const cancelledRef = useRef(false);

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      const t = setTimeout(resolve, ms);
      // Store for cleanup — but simpler to just let it expire
      if (cancelledRef.current) clearTimeout(t);
    });

  const flyToAndWait = useCallback(
    (
      map: maplibregl.Map,
      options: maplibregl.FlyToOptions
    ): Promise<void> =>
      new Promise((resolve) => {
        map.once("moveend", () => resolve());
        map.flyTo(options);
      }),
    []
  );

  const playSequence = useCallback(async () => {
    const map = mapRef.current;
    if (!map || stops.length === 0 || cancelledRef.current) return;

    setPlaying(true);
    setFinished(false);
    setCurrentStop(-1);

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Remove previous trail line if any
    if (map.getLayer("trail-line")) map.removeLayer("trail-line");
    if (map.getSource("trail")) map.removeSource("trail");

    // Add trail source (empty at first)
    map.addSource("trail", {
      type: "geojson",
      data: {
        type: "Feature",
        geometry: { type: "LineString", coordinates: [] },
        properties: {},
      },
    });

    map.addLayer({
      id: "trail-line",
      type: "line",
      source: "trail",
      paint: {
        "line-color": "#ffffff",
        "line-width": 2.5,
        "line-opacity": 0.5,
      },
      layout: {
        "line-cap": "round",
        "line-join": "round",
      },
    });

    const trailCoords: [number, number][] = [];

    // Step 0: Start zoomed out
    await flyToAndWait(map, {
      center: [103.8198, 1.3521],
      zoom: 11,
      pitch: 0,
      bearing: 0,
      duration: 1500,
      essential: true,
    });

    if (cancelledRef.current) return;
    await sleep(400);

    // Fly to each stop
    for (let i = 0; i < stops.length; i++) {
      if (cancelledRef.current) return;
      const { place } = stops[i];
      setCurrentStop(i);

      await flyToAndWait(map, {
        center: [place.lng, place.lat],
        zoom: 15.5,
        pitch: 60,
        bearing: BEARINGS[i] ?? 0,
        duration: i === 0 ? FLY_DURATION : FLY_DURATION - 300,
        essential: true,
      });

      if (cancelledRef.current) return;

      // Update trail line
      trailCoords.push([place.lng, place.lat]);
      (map.getSource("trail") as maplibregl.GeoJSONSource).setData({
        type: "Feature",
        geometry: { type: "LineString", coordinates: trailCoords },
        properties: {},
      });

      // Add floating label marker
      const el = document.createElement("div");
      el.className = "taste-trail-label";
      el.innerHTML = `
        <div style="
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(8px);
          color: white;
          padding: 6px 12px;
          border-radius: 8px;
          font-family: var(--font-syne), sans-serif;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
          border: 1px solid rgba(255,255,255,0.1);
          animation: trailLabelIn 0.3s ease-out forwards;
        ">
          <span style="opacity:0.4; margin-right: 6px;">#${i + 1}</span>${place.name}
        </div>
      `;

      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([place.lng, place.lat])
        .addTo(map);
      markersRef.current.push(marker);

      // Pause to show label
      await sleep(PAUSE_DURATION);
    }

    if (cancelledRef.current) return;

    // Outro: pull back to show full trail
    await flyToAndWait(map, {
      center: [103.8198, 1.3521],
      zoom: 11.5,
      pitch: 0,
      bearing: 0,
      duration: 2000,
      essential: true,
    });

    setPlaying(false);
    setFinished(true);
    setCurrentStop(-1);
  }, [stops, flyToAndWait]);

  // Init map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    cancelledRef.current = false;

    async function initMap() {
      try {
        const res = await fetch("/api/grab/style?theme=basic");
        if (!res.ok) throw new Error("Failed to load map style");
        const style = await res.json();
        if (cancelledRef.current || !containerRef.current) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style,
          center: [103.8198, 1.3521],
          zoom: 11,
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
          if (cancelledRef.current) return;
          mapRef.current = map;
          setLoading(false);
        });
      } catch (err) {
        if (!cancelledRef.current) {
          setError(
            err instanceof Error ? err.message : "Failed to load map"
          );
          setLoading(false);
        }
      }
    }

    initMap();
    return () => {
      cancelledRef.current = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-play via IntersectionObserver
  useEffect(() => {
    if (!containerRef.current || loading) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPlayedRef.current && mapRef.current) {
          hasPlayedRef.current = true;
          playSequence();
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [loading, playSequence]);

  if (error) {
    return (
      <div className="w-full h-full bg-neutral-900 flex items-center justify-center">
        <p className="text-neutral-500 text-sm">Map unavailable</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {loading && (
        <div className="absolute inset-0 bg-[#0a0a0a] flex items-center justify-center z-10">
          <div className="w-5 h-5 border-2 border-neutral-700 border-t-white rounded-full animate-spin" />
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />

      {/* Title overlay */}
      <div className="absolute top-6 left-0 right-0 text-center z-20 pointer-events-none">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.4em] text-white/30"
          style={{ fontFamily: "var(--font-syne)" }}
        >
          Your Taste Trail
        </p>
      </div>

      {/* Current stop indicator */}
      {playing && currentStop >= 0 && (
        <div className="absolute bottom-16 left-0 right-0 text-center z-20 pointer-events-none">
          <div className="inline-flex items-center gap-1.5">
            {stops.map((_, i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                style={{
                  backgroundColor:
                    i <= currentStop
                      ? "rgba(255,255,255,0.8)"
                      : "rgba(255,255,255,0.15)",
                  transform: i === currentStop ? "scale(1.5)" : "scale(1)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Replay button */}
      {finished && (
        <div className="absolute bottom-6 left-0 right-0 text-center z-20">
          <button
            onClick={() => {
              hasPlayedRef.current = false;
              playSequence();
            }}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-4 py-2 rounded-full border border-white/10 transition-colors"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            Replay
          </button>
        </div>
      )}

      {/* CSS for label animation */}
      <style jsx global>{`
        @keyframes trailLabelIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
