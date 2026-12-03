import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "../ScrollReveal";
import type { SportCard } from "@/lib/queries";

// Icons that exist in public/images/sportsIcon
const ICONS = new Set(["cricket", "football", "kabaddi", "badminton", "tennis", "hockey"]);

export default function SportsGrid({ sports }: { sports: SportCard[] }) {
  if (sports.length === 0) return null;

  return (
    <section className="py-24 bg-blush/50">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal className="mb-16 text-center">
          <h2 className="text-3xl md:text-4xl font-light text-plum">
            Browse by <span className="italic font-normal">Sport</span>
          </h2>
          <div className="w-16 h-1 bg-rose mx-auto mt-4 rounded-full" />
        </ScrollReveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {sports.map((sport, index) => (
            <ScrollReveal key={sport.id} delay={((index % 3) + 1) as 1 | 2 | 3} className="group">
              <Link
                href={`/sport/${sport.id}`}
                className="flex flex-col items-center p-8 bg-blush border border-rose/10 rounded-2xl transition-all duration-500 hover:shadow-xl hover:shadow-rose/5 hover:-translate-y-2 group"
              >
                <div
                  className={`${index % 2 === 0 ? "bg-rose" : "bg-plum"} p-4 rounded-xl mb-4 text-blush transition-transform duration-500 group-hover:scale-110 shadow-lg`}
                >
                  <div className="relative w-8 h-8 flex items-center justify-center">
                    {ICONS.has(sport.id) ? (
                      <Image
                        src={`/images/sportsIcon/${sport.id}.png`}
                        alt=""
                        fill
                        sizes="32px"
                        className="object-contain invert brightness-0"
                      />
                    ) : (
                      <span className="font-sans font-bold text-lg">{sport.name.charAt(0)}</span>
                    )}
                  </div>
                </div>
                <span className="font-sans text-[10px] tracking-[0.2em] uppercase text-plum/60 group-hover:text-rose font-bold transition-colors">
                  {sport.name}
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
