"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { UserPlaceRating, Place } from "@/lib/types";
import { SENTIMENT_COLORS } from "@/lib/types";

type PlacePin = {
  rating: UserPlaceRating;
  place: Place;
};

type PlaceMapProps = {
  pins: PlacePin[];
  onPinClick?: (rating: UserPlaceRating, place: Place) => void;
};

export default function PlaceMap({ pins, onPinClick }: PlaceMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const addMarkers = useCallback(
    (map: maplibregl.Map, pinData: PlacePin[]) => {
      // Clear existing markers
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      pinData.forEach(({ rating, place }) => {
        const color = SENTIMENT_COLORS[rating.sentiment];

        // Outer wrapper — MapLibre controls this element's transform
        const el = document.createElement("div");
        el.style.cursor = "pointer";

        // Inner dot — we can safely transform this for hover effects
        const dot = document.createElement("div");
        dot.style.width = "28px";
        dot.style.height = "28px";
        dot.style.borderRadius = "50%";
        dot.style.backgroundColor = color;
        dot.style.border = "3px solid white";
        dot.style.boxShadow = "0 2px 6px rgba(0,0,0,0.25)";
        dot.style.transition = "transform 0.15s ease";
        dot.style.position = "relative";
        el.appendChild(dot);

        // Rank badge for top 5
        if (rating.rank && rating.rank <= 5) {
          const badge = document.createElement("span");
          badge.textContent = String(rating.rank);
          badge.style.position = "absolute";
          badge.style.top = "-6px";
          badge.style.right = "-6px";
          badge.style.width = "16px";
          badge.style.height = "16px";
          badge.style.borderRadius = "50%";
          badge.style.backgroundColor = "#171717";
          badge.style.color = "white";
          badge.style.fontSize = "9px";
          badge.style.fontWeight = "700";
          badge.style.display = "flex";
          badge.style.alignItems = "center";
          badge.style.justifyContent = "center";
          badge.style.lineHeight = "1";
          dot.appendChild(badge);
        }

        el.addEventListener("mouseenter", () => {
          dot.style.transform = "scale(1.2)";
        });
        el.addEventListener("mouseleave", () => {
          dot.style.transform = "scale(1)";
        });

        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([place.lng, place.lat])
          .addTo(map);

        el.addEventListener("click", (e) => {
          e.stopPropagation();

          // Close any existing popup
          if (popupRef.current) {
            popupRef.current.remove();
          }

          const sentimentLabel =
            rating.sentiment === "liked"
              ? "Liked"
              : rating.sentiment === "fine"
                ? "Fine"
                : "Disliked";

          const labels = rating.details.labels
            .slice(0, 4)
            .map(
              (l) =>
                `<span style="display:inline-block;padding:2px 8px;background:#f5f5f5;border-radius:99px;font-size:11px;color:#525252;margin:2px 2px 0 0">${l}</span>`
            )
            .join("");

          const noteExcerpt = rating.details.note
            ? `<p style="font-size:12px;color:#737373;margin-top:6px;line-height:1.4">"${rating.details.note.slice(0, 80)}${rating.details.note.length > 80 ? "..." : ""}"</p>`
            : "";

          const popup = new maplibregl.Popup({
            offset: 20,
            closeButton: true,
            maxWidth: "260px",
          })
            .setLngLat([place.lng, place.lat])
            .setHTML(
              `<div style="font-family:system-ui,sans-serif;padding:4px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                  <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${color}"></span>
                  <span style="font-size:11px;color:#737373">${sentimentLabel}${rating.rank ? ` · #${rating.rank}` : ""}</span>
                </div>
                <p style="font-size:14px;font-weight:600;margin:0 0 2px">${place.name}</p>
                <p style="font-size:12px;color:#a3a3a3;margin:0 0 6px">${[place.neighborhood, place.category].filter(Boolean).join(" · ")}</p>
                <div style="display:flex;flex-wrap:wrap">${labels}</div>
                ${noteExcerpt}
              </div>`
            )
            .addTo(map);

          popupRef.current = popup;

          if (onPinClick) {
            onPinClick(rating, place);
          }
        });

        markersRef.current.push(marker);
      });
    },
    [onPinClick]
  );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let cancelled = false;

    async function initMap() {
      try {
        const res = await fetch("/api/grab/style?theme=basic");
        if (!res.ok) {
          throw new Error(`Failed to load map style (${res.status})`);
        }
        const style = await res.json();

        if (cancelled || !containerRef.current) return;

        const map = new maplibregl.Map({
          container: containerRef.current,
          style,
          center: [103.8198, 1.3521],
          zoom: 12,
          attributionControl: false,
        });

        map.addControl(
          new maplibregl.AttributionControl({
            customAttribution: "Grab | OpenStreetMap contributors",
            compact: false,
          }),
          "bottom-right"
        );

        map.addControl(
          new maplibregl.NavigationControl({ showCompass: false }),
          "top-right"
        );

        map.on("load", () => {
          if (cancelled) return;
          mapRef.current = map;
          setLoading(false);
          addMarkers(map, pins);
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load map. Please try again."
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

  // Update markers when pins change
  useEffect(() => {
    if (mapRef.current) {
      addMarkers(mapRef.current, pins);
    }
  }, [pins, addMarkers]);

  if (error) {
    return (
      <div className="flex-1 bg-[#e8e0d8] flex items-center justify-center min-h-[400px]">
        <div className="text-center px-6">
          <p className="text-3xl mb-3">🗺️</p>
          <p className="text-sm font-medium text-foreground mb-1">
            Map unavailable
          </p>
          <p className="text-xs text-muted max-w-xs">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-xs px-3 py-1.5 bg-foreground text-background rounded-lg hover:opacity-90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative min-h-[400px]">
      {loading && (
        <div className="absolute inset-0 bg-[#e8e0d8] flex items-center justify-center z-10">
          <div className="text-center">
            <div className="w-6 h-6 border-2 border-muted/30 border-t-foreground rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-muted">Loading map...</p>
          </div>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full absolute inset-0" />
    </div>
  );
}
