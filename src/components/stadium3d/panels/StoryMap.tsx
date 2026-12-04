"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { OSM_CONFIG } from "@/lib/maps";
import type { StoryStop } from "@/lib/sport-stories";

const ROSE = "#810000";

function markerIcon(n: number, state: "past" | "current" | "future") {
  const size = state === "current" ? 38 : 26;
  const bg = state === "future" ? "#c4b5a2" : ROSE;
  const ring = state === "current" ? "box-shadow:0 0 0 6px rgba(129,0,0,0.25),0 6px 16px rgba(0,0,0,0.35);" : "box-shadow:0 2px 6px rgba(0,0,0,0.3);";
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:999px;background:${bg};color:#EEEBDD;border:2px solid #fff;${ring}display:flex;align-items:center;justify-content:center;font:700 ${state === "current" ? 14 : 11}px Montserrat,system-ui,sans-serif;transition:all .3s">${n}</div>`,
  });
}

/** Zoom out for long hops (across continents), in for nearby ones */
function zoomFor(from: StoryStop | undefined, to: StoryStop) {
  if (!from) return 4;
  const km = L.latLng(from.lat, from.lng).distanceTo(L.latLng(to.lat, to.lng)) / 1000;
  if (km > 4000) return 3;
  if (km > 1200) return 4;
  return 5;
}

/**
 * Leaflet map that flies from stop to stop and draws the path travelled so far.
 * Controlled by `index`; the parent decides when to advance.
 */
export default function StoryMap({ stops, index, onSelect }: { stops: StoryStop[]; index: number; onSelect: (i: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<L.Marker[]>([]);
  const trail = useRef<L.Polyline | null>(null);
  const active = useRef<L.Polyline | null>(null);
  const prevIndex = useRef(-1);
  const frame = useRef(0);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Create the map once
  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true, worldCopyJump: true }).setView([22, 78], 3);
    L.tileLayer(OSM_CONFIG.tileUrl, { attribution: OSM_CONFIG.attribution, maxZoom: 12 }).addTo(m);
    L.control.zoom({ position: "bottomright" }).addTo(m);
    map.current = m;
    // The modal animates in; recompute size once it has settled
    const t = setTimeout(() => m.invalidateSize(), 350);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame.current);
      m.remove();
      map.current = null;
    };
  }, []);

  // Markers and dashed full route for a new set of stops
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk) => mk.remove());
    trail.current?.remove();
    active.current?.remove();
    prevIndex.current = -1;
    L.polyline(
      stops.map((s) => [s.lat, s.lng] as L.LatLngTuple),
      { color: "#1b1717", weight: 1.5, opacity: 0.35, dashArray: "4 8" }
    ).addTo(m);
    trail.current = L.polyline([], { color: ROSE, weight: 4, opacity: 0.9 }).addTo(m);
    active.current = L.polyline([], { color: ROSE, weight: 4, opacity: 0.9 }).addTo(m);
    markers.current = stops.map((s, i) =>
      L.marker([s.lat, s.lng], { icon: markerIcon(i + 1, "future"), zIndexOffset: i })
        .addTo(m)
        .on("click", () => onSelectRef.current(i))
    );
    return () => {
      m.eachLayer((layer) => {
        if (layer instanceof L.Polyline || layer instanceof L.Marker) layer.remove();
      });
    };
  }, [stops]);

  // Animate to the current stop
  useEffect(() => {
    const m = map.current;
    const stop = stops[index];
    if (!m || !stop) return;
    const from = stops[prevIndex.current] ?? undefined;
    const forward = index === prevIndex.current + 1;

    markers.current.forEach((mk, i) => {
      mk.setIcon(markerIcon(i + 1, i < index ? "past" : i === index ? "current" : "future"));
      mk.setZIndexOffset(i === index ? 1000 : i);
    });

    // Path walked so far, with the newest leg drawn progressively
    const done = stops.slice(0, forward ? index : index + 1).map((s) => [s.lat, s.lng] as L.LatLngTuple);
    trail.current?.setLatLngs(done);
    active.current?.setLatLngs([]);
    cancelAnimationFrame(frame.current);
    if (forward && from) {
      const start = performance.now();
      const draw = (now: number) => {
        const k = Math.min(1, (now - start) / 1400);
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        active.current?.setLatLngs([
          [from.lat, from.lng],
          [from.lat + (stop.lat - from.lat) * e, from.lng + (stop.lng - from.lng) * e],
        ]);
        if (k < 1) frame.current = requestAnimationFrame(draw);
      };
      frame.current = requestAnimationFrame(draw);
    }

    m.flyTo([stop.lat, stop.lng], zoomFor(from, stop), { duration: from ? 1.8 : 1.2 });
    prevIndex.current = index;
  }, [index, stops]);

  return <div ref={el} className="h-full w-full bg-[#aad3df]" />;
}
