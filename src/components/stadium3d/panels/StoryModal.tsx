"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Pause, Play, RotateCcw, X } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import type { Legend, StoryStop } from "@/lib/sport-stories";

const StoryMap = dynamic(() => import("./StoryMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#aad3df]" />,
});

const STEP_MS = 6000;

type Photos = Record<string, { id: string; image: string | null }>;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** Portrait in the style of the player pages, or initials when there is no photo */
function Portrait({ name, image, size }: { name: string; image?: string | null; size: "lg" | "sm" }) {
  const box = size === "lg" ? "h-28 w-24 rounded-[1.5rem] md:h-32 md:w-28" : "h-7 w-7 rounded-full";
  if (!image) {
    return (
      <span className={`${box} flex shrink-0 items-center justify-center bg-plum font-sans font-bold text-blush ${size === "lg" ? "text-2xl" : "text-[10px]"}`}>
        {initials(name)}
      </span>
    );
  }
  const px = size === "lg" ? 320 : 64;
  return (
    <span className={`${box} relative shrink-0 overflow-hidden border border-rose/10 shadow-lg`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getOptimizedImageUrl(image, { width: px, height: Math.round(px * 1.15), crop: "fill" })}
        alt={name}
        className="h-full w-full object-cover saturate-[0.85]"
      />
      {size === "lg" && <span className="absolute inset-0 bg-gradient-to-t from-plum via-transparent to-transparent opacity-40" />}
    </span>
  );
}

/**
 * Full-screen story: an animated map on one side and the current stop on the
 * other. Plays automatically; pause, step or click any stop to jump.
 */
export default function StoryModal({
  mode,
  sportName,
  history,
  legends,
  photos,
  onClose,
}: {
  mode: "history" | "legends";
  sportName: string;
  history: StoryStop[];
  legends: Legend[];
  photos: Photos;
  onClose: () => void;
}) {
  const [legendIndex, setLegendIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const legend = mode === "legends" ? legends[legendIndex] : null;
  const stops = useMemo(() => (legend ? legend.journey : history), [legend, history]);
  const stop = stops[index];
  const atEnd = index >= stops.length - 1;
  const profile = legend ? photos[legend.name] : undefined;

  // Auto-advance; stop at the end
  useEffect(() => {
    if (!playing || atEnd) return;
    const t = setTimeout(() => setIndex((i) => i + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, index, atEnd]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(stops.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, stops.length]);

  const pickLegend = (i: number) => {
    setLegendIndex(i);
    setIndex(0);
    setPlaying(true);
  };

  if (!stop) return null;

  return (
    <div className="fixed inset-0 z-50 bg-plum/70 p-3 backdrop-blur-sm md:p-8" onClick={onClose}>
      {/* Explicit heights (not percentages of a stretched flex item) so Safari sizes the map */}
      <div
        className="mx-auto flex h-full w-full max-w-7xl flex-col overflow-hidden rounded-3xl bg-blush shadow-2xl md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-[38vh] shrink-0 md:h-full md:flex-1">
          <StoryMap
            stops={stops}
            index={index}
            onSelect={(i) => {
              setIndex(i);
              setPlaying(false);
            }}
          />
          <div key={`${legendIndex}-${index}`} className="pointer-events-none absolute bottom-4 left-4 right-4 z-[500] animate-[fadeUp_0.6s_ease-out_both] md:right-auto md:max-w-md">
            <div className="rounded-2xl bg-plum/90 p-4 text-blush shadow-2xl backdrop-blur">
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-peach">
                <MapPin size={11} className="mr-1 inline" />
                {stop.place}
              </p>
              <p className="mt-1 text-3xl leading-none">{stop.year}</p>
              <p className="mt-1 text-lg">{stop.title}</p>
            </div>
          </div>
          {playing && !atEnd && (
            <div className="absolute inset-x-0 top-0 z-[500] h-1 bg-plum/10">
              <div key={`${legendIndex}-${index}`} className="h-full bg-rose" style={{ animation: `grow ${STEP_MS}ms linear forwards` }} />
            </div>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:w-[420px] md:flex-none">
          <div className="flex items-start gap-4 border-b border-rose/10 p-5">
            {legend && <Portrait name={legend.name} image={profile?.image} size="lg" />}
            <div className="min-w-0 flex-1">
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.35em] text-rose">
                {mode === "history" ? `History of ${sportName}` : `Legends of ${sportName}`}
              </p>
              <p className="mt-1 text-2xl leading-tight text-plum">{legend ? legend.name : `How ${sportName.toLowerCase()} grew in India`}</p>
              {legend && (
                <>
                  <p className="mt-1 font-sans text-xs leading-relaxed text-plum/60">
                    {legend.role} · {legend.summary}
                  </p>
                  {profile && (
                    <Link
                      href={`/player/${profile.id}`}
                      className="mt-2 inline-flex items-center gap-1 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-rose hover:underline"
                    >
                      View profile <ArrowUpRight size={12} />
                    </Link>
                  )}
                </>
              )}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 rounded-full p-1 text-plum/50 hover:bg-plum/5 hover:text-rose">
              <X size={20} />
            </button>
          </div>

          {legends.length > 0 && mode === "legends" && (
            <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-rose/10 px-5 py-3">
              {legends.map((l, i) => (
                <button
                  key={l.name}
                  type="button"
                  onClick={() => pickLegend(i)}
                  className={`flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3 font-sans text-[11px] font-semibold transition-colors ${
                    i === legendIndex ? "bg-plum text-blush" : "border border-rose/20 text-plum/70 hover:border-rose"
                  }`}
                >
                  <Portrait name={l.name} image={photos[l.name]?.image} size="sm" />
                  {l.name}
                </button>
              ))}
            </div>
          )}

          <ol className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
            {stops.map((s, i) => (
              <li key={`${s.year}-${s.title}`}>
                <button
                  type="button"
                  onClick={() => {
                    setIndex(i);
                    setPlaying(false);
                  }}
                  className={`flex w-full gap-3 rounded-2xl p-3 text-left transition-all duration-500 ${
                    i === index ? "bg-white shadow-lg" : i < index ? "opacity-70 hover:bg-white/60" : "opacity-40 hover:bg-white/60"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-sans text-[11px] font-bold ${
                      i <= index ? "bg-rose text-blush" : "bg-peach text-blush"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-rose">
                      {s.year} · {s.place}
                    </span>
                    <span className="block text-base leading-snug text-plum">{s.title}</span>
                    {i === index && <span className="mt-1 block font-sans text-xs leading-relaxed text-plum/70">{s.text}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-rose/10 p-4">
            <button
              type="button"
              onClick={() => {
                setIndex((i) => Math.max(0, i - 1));
                setPlaying(false);
              }}
              disabled={index === 0}
              className="rounded-full border border-rose/20 p-2.5 text-plum disabled:opacity-30"
              aria-label="Previous"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (atEnd) {
                  setIndex(0);
                  setPlaying(true);
                } else setPlaying((p) => !p);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-plum py-2.5 font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-blush hover:bg-rose"
            >
              {atEnd ? <RotateCcw size={14} /> : playing ? <Pause size={14} /> : <Play size={14} />}
              {atEnd ? "Replay" : playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIndex((i) => Math.min(stops.length - 1, i + 1));
                setPlaying(false);
              }}
              disabled={atEnd}
              className="rounded-full border border-rose/20 p-2.5 text-plum disabled:opacity-30"
              aria-label="Next"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <p className="shrink-0 px-5 pb-3 text-center font-sans text-[10px] text-plum/40">
            Stop {index + 1} of {stops.length}
            {mode === "legends" && legendIndex < legends.length - 1 && atEnd && (
              <>
                {" · "}
                <button type="button" className="font-semibold text-rose underline" onClick={() => pickLegend(legendIndex + 1)}>
                  Next legend: {legends[legendIndex + 1].name}
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
