"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight, MapPin, Pause, Play, RotateCcw, X } from "lucide-react";
import type { Legend, StoryStop } from "@/lib/sport-stories";

const StoryMap = dynamic(() => import("./StoryMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#aad3df]" />,
});

const STEP_MS = 6000;

/**
 * Full-screen story: an animated map on one side and the current stop on the
 * other. Plays automatically; pause, step or click any stop to jump.
 */
export default function StoryModal({
  mode,
  sportName,
  history,
  legends,
  onClose,
}: {
  mode: "history" | "legends";
  sportName: string;
  history: StoryStop[];
  legends: Legend[];
  onClose: () => void;
}) {
  const [legendIndex, setLegendIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const legend = mode === "legends" ? legends[legendIndex] : null;
  const stops = useMemo(() => (legend ? legend.journey : history), [legend, history]);
  const stop = stops[index];
  const atEnd = index >= stops.length - 1;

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
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-plum/70 p-3 backdrop-blur-sm md:p-8" onClick={onClose}>
      <div className="flex w-full max-w-7xl flex-col overflow-hidden rounded-3xl bg-blush shadow-2xl md:flex-row" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-[46%] shrink-0 md:h-auto md:flex-1">
          <StoryMap stops={stops} index={index} onSelect={(i) => { setIndex(i); setPlaying(false); }} />
          {/* Caption over the map */}
          <div key={`${legendIndex}-${index}`} className="pointer-events-none absolute bottom-4 left-4 right-4 z-[500] animate-[fadeUp_0.6s_ease-out] md:right-auto md:max-w-md">
            <div className="rounded-2xl bg-plum/90 p-4 text-blush shadow-2xl backdrop-blur">
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-peach">
                <MapPin size={11} className="mr-1 inline" />
                {stop.place}
              </p>
              <p className="mt-1 text-3xl leading-none">{stop.year}</p>
              <p className="mt-1 text-lg">{stop.title}</p>
            </div>
          </div>
          {/* Progress of the current step */}
          {playing && !atEnd && (
            <div className="absolute inset-x-0 top-0 z-[500] h-1 bg-plum/10">
              <div key={`${legendIndex}-${index}`} className="h-full bg-rose" style={{ animation: `grow ${STEP_MS}ms linear forwards` }} />
            </div>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:w-[400px] md:flex-none">
          <div className="flex items-start justify-between gap-3 border-b border-rose/10 p-5">
            <div>
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.35em] text-rose">
                {mode === "history" ? `History of ${sportName}` : `Legends of ${sportName}`}
              </p>
              <p className="mt-1 text-2xl leading-tight text-plum">{legend ? legend.name : `How ${sportName.toLowerCase()} grew in India`}</p>
              {legend && (
                <p className="mt-1 font-sans text-xs text-plum/60">
                  {legend.role} · {legend.summary}
                </p>
              )}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 text-plum/50 hover:bg-plum/5 hover:text-rose">
              <X size={20} />
            </button>
          </div>

          {legends.length > 0 && mode === "legends" && (
            <div className="flex gap-2 overflow-x-auto border-b border-rose/10 px-5 py-3">
              {legends.map((l, i) => (
                <button
                  key={l.name}
                  type="button"
                  onClick={() => pickLegend(i)}
                  className={`shrink-0 rounded-full px-3 py-1.5 font-sans text-[11px] font-semibold transition-colors ${
                    i === legendIndex ? "bg-plum text-blush" : "border border-rose/20 text-plum/70 hover:border-rose"
                  }`}
                >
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

          <div className="flex items-center justify-between gap-2 border-t border-rose/10 p-4">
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
          <p className="px-5 pb-3 text-center font-sans text-[10px] text-plum/40">
            Stop {index + 1} of {stops.length}
            {mode === "legends" && legends.length > 1 && legendIndex < legends.length - 1 && atEnd && (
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
