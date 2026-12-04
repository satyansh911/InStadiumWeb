"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Brain, Heart, PlayCircle, Target, Trophy, Users, X, Zap, type LucideIcon } from "lucide-react";
import type { WhyContent } from "@/lib/sport-stories";

const ICONS: Record<WhyContent["reasons"][number]["icon"], LucideIcon> = {
  heart: Heart,
  brain: Brain,
  users: Users,
  trophy: Trophy,
  zap: Zap,
  target: Target,
};

/** "Why play this sport?": motivation, benefits and how to get started */
export default function WhyModal({
  sportId,
  sportName,
  why,
  tags,
  videoUrl,
  onClose,
}: {
  sportId: string;
  sportName: string;
  why: WhyContent;
  tags: string[];
  videoUrl?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum/70 p-3 backdrop-blur-sm md:p-8" onClick={onClose}>
      <div
        className="relative max-h-full w-full max-w-4xl overflow-y-auto rounded-3xl bg-blush shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative overflow-hidden bg-plum p-8 text-blush md:p-12">
          <div className="bg-pinstripe-light pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.4em] text-peach">Why {sportName}?</p>
              <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 shrink-0 rounded-full p-1 text-blush/60 hover:text-blush">
                <X size={22} />
              </button>
            </div>
            <h2 className="mt-3 max-w-2xl text-4xl font-light leading-tight md:text-5xl">{why.headline}</h2>
            <p className="mt-5 max-w-2xl font-sans text-sm leading-relaxed text-blush/75">{why.intro}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="rounded-full border border-blush/20 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.15em] text-blush/80">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2 md:p-10">
          {why.reasons.map((r, i) => {
            const Icon = ICONS[r.icon];
            return (
              <div
                key={r.title}
                className="flex gap-4 rounded-2xl border border-rose/10 bg-white/60 p-5"
                style={{ animation: `fadeUp 0.5s ease-out ${0.1 + i * 0.1}s both` }}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose text-blush">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-xl text-plum">{r.title}</p>
                  <p className="mt-1 font-sans text-xs leading-relaxed text-plum/65">{r.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-rose/10 p-6 md:p-10">
          <p className="font-sans text-[10px] font-bold uppercase tracking-[0.35em] text-rose">How to get started</p>
          <ol className="mt-4 space-y-3">
            {why.start.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-plum font-sans text-xs font-bold text-blush">{i + 1}</span>
                <span className="pt-1 font-sans text-sm text-plum/80">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/sport/${sportId}`}
              className="rounded-2xl bg-plum px-6 py-3 font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-blush hover:bg-rose"
            >
              Explore {sportName}
            </Link>
            {videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-2xl border border-rose/20 px-6 py-3 font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-plum hover:border-rose"
              >
                <PlayCircle size={15} /> Watch a beginner&apos;s guide
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
