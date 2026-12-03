import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ScrollReveal from "../ScrollReveal";
import StadiumTile from "../stadium/StadiumTile";
import type { StadiumCard } from "@/lib/queries";

export default function AffiliatedStadiums({ stadiums, sportName }: { stadiums: StadiumCard[]; sportName: string }) {
  return (
    <section className="py-24 bg-blush border-t border-rose/5">
      <div className="max-w-7xl mx-auto px-6">
        <ScrollReveal className="mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-4 block">Venues</span>
              <h2 className="text-4xl md:text-6xl font-light text-plum">
                {sportName} <span className="italic">Arenas</span>
              </h2>
            </div>
            <Link
              href="/stadiums"
              className="group flex items-center gap-3 font-sans text-[11px] tracking-[0.2em] uppercase text-plum/50 hover:text-rose transition-colors"
            >
              All Stadiums
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>

        {stadiums.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {stadiums.map((stadium, idx) => (
              <ScrollReveal key={stadium.id} delay={((idx % 3) + 1) as 1 | 2 | 3}>
                <StadiumTile stadium={stadium} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <p className="py-24 text-center font-sans text-xs tracking-widest text-plum/40 uppercase">
            No {sportName} venues are listed yet.
          </p>
        )}
      </div>
    </section>
  );
}
