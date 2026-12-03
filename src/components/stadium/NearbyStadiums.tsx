"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, LocateFixed, Loader2 } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import StadiumTile from "./StadiumTile";
import { calculateDistance } from "@/lib/geo";
import type { StadiumCard } from "@/lib/queries";

type Status = "idle" | "locating" | "located" | "denied" | "unsupported";

/** Stadiums closest to the visitor, after they choose to share their location. */
export default function NearbyStadiums({ stadiums }: { stadiums: StadiumCard[] }) {
  const [status, setStatus] = useState<Status>("idle");
  const [nearest, setNearest] = useState<(StadiumCard & { distanceKm: number })[]>([]);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setNearest(
          stadiums
            .filter((stadium) => stadium.latitude != null && stadium.longitude != null)
            .map((stadium) => ({
              ...stadium,
              distanceKm: calculateDistance(coords.latitude, coords.longitude, stadium.latitude!, stadium.longitude!),
            }))
            .sort((a, b) => a.distanceKm - b.distanceKm)
            .slice(0, 3)
        );
        setStatus("located");
      },
      () => setStatus("denied"),
      { timeout: 10000 }
    );
  };

  return (
    <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto border-t border-rose/10">
      <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
        <div>
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold block mb-4">Near You</span>
          <h2 className="text-4xl md:text-6xl font-light text-plum">
            Stadiums <span className="italic">Closest</span> to You
          </h2>
        </div>
        <Link
          href="/stadiums"
          className="group flex items-center gap-3 font-sans text-[11px] tracking-[0.2em] uppercase text-plum/60 hover:text-rose transition-colors"
        >
          All Stadiums
          <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </ScrollReveal>

      {status === "located" && nearest.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {nearest.map((stadium, index) => (
            <ScrollReveal key={stadium.id} delay={(index % 3) as 0 | 1 | 2}>
              <StadiumTile stadium={stadium} distanceKm={stadium.distanceKm} />
            </ScrollReveal>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center border border-dashed border-rose/20 rounded-3xl">
          <p className="font-sans text-sm text-plum/60 mb-8 max-w-md mx-auto">
            {status === "denied"
              ? "Location access was blocked. Allow it in your browser settings to see the stadiums nearest to you."
              : status === "unsupported"
                ? "Your browser can't share its location."
                : status === "located"
                  ? "None of our stadiums have map coordinates yet."
                  : "Share your location to see which stadiums are nearest to you. It is only used in your browser."}
          </p>
          {status !== "unsupported" && (
            <button
              onClick={locate}
              disabled={status === "locating"}
              className="inline-flex items-center gap-3 bg-rose text-blush font-sans text-xs uppercase tracking-[0.2em] px-8 py-4 rounded-full hover:bg-plum transition-colors disabled:opacity-60"
            >
              {status === "locating" ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
              {status === "locating" ? "Locating..." : "Use my location"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
