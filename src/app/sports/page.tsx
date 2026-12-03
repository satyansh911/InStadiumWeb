import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { getSportCards } from "@/lib/queries";
import { SPORT_GUIDES } from "@/lib/sports-data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Sports",
  description: "Interactive rulebooks, history and legendary athletes for India's most loved sports.",
};

// Icons that exist in public/images/sportsIcon
const ICONS = new Set(["cricket", "football", "kabaddi", "badminton", "tennis", "hockey"]);

export default async function SportsPage() {
  const sports = await getSportCards();

  return (
    <main className="min-h-screen bg-blush selection:bg-rose selection:text-blush">
      <Navbar />

      <section className="relative pt-48 pb-24 px-6 bg-plum overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-pinstripe-light" />
        <div className="max-w-7xl mx-auto relative z-10">
          <ScrollReveal>
            <h1 className="text-5xl md:text-8xl font-light text-blush mb-8 italic">
              The <span className="not-italic font-normal">Sporting</span> Spirit
            </h1>
            <p className="text-blush/60 font-sans text-[11px] md:text-xs tracking-[0.4em] uppercase leading-loose max-w-3xl">
              Interactive rulebooks, history and legendary athletes for India&apos;s most loved sports.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {sports.map((sport, idx) => (
            <ScrollReveal key={sport.id} delay={((idx % 3) + 1) as 1 | 2 | 3}>
              <Link
                href={`/sport/${sport.id}`}
                className="group flex flex-col h-full p-10 bg-white rounded-3xl border border-rose/5 shadow-xl shadow-plum/5 hover:border-rose/20 hover:-translate-y-1 transition-all duration-500"
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="bg-rose p-4 rounded-xl">
                    <div className="relative w-8 h-8 flex items-center justify-center text-blush font-bold">
                      {ICONS.has(sport.id) ? (
                        <Image src={`/images/sportsIcon/${sport.id}.png`} alt="" fill sizes="32px" className="object-contain invert brightness-0" />
                      ) : (
                        sport.name.charAt(0)
                      )}
                    </div>
                  </div>
                  <ChevronRight className="text-rose/30 group-hover:text-rose group-hover:translate-x-1 transition-all" />
                </div>
                <h2 className="text-3xl font-light text-plum group-hover:italic group-hover:text-rose transition-all mb-4">{sport.name}</h2>
                <p className="text-plum/60 font-sans text-sm leading-relaxed mb-8 flex-1">
                  {SPORT_GUIDES[sport.id]?.description ?? sport.description}
                </p>
                <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-plum/40">
                  {sport.stadiumCount} {sport.stadiumCount === 1 ? "stadium" : "stadiums"} &bull; {sport.playerCount}{" "}
                  {sport.playerCount === 1 ? "player" : "players"}
                </p>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
