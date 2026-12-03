import Link from "next/link";
import ScrollReveal from "./ScrollReveal";
import StadiumTile from "./stadium/StadiumTile";
import type { StadiumCard } from "@/lib/queries";

/** The largest stadiums by capacity. */
export default function FeaturedStadiums({ stadiums }: { stadiums: StadiumCard[] }) {
  if (stadiums.length === 0) return null;

  return (
    <section className="py-32 md:py-48 px-6 md:px-12 max-w-7xl mx-auto">
      <ScrollReveal className="text-center mb-24">
        <h2 className="text-4xl md:text-5xl font-light mb-6 text-plum">
          Explore <span className="italic">Iconic</span> Venues
        </h2>
        <Link
          href="/stadiums"
          className="link-underline font-sans text-[11px] uppercase tracking-[0.2em] text-plum/60 hover:text-rose transition-colors duration-300"
        >
          View All Stadiums
        </Link>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-24 gap-x-12 lg:gap-x-16">
        {stadiums.map((stadium, index) => (
          <ScrollReveal
            key={stadium.id}
            delay={(index + 1) as 1 | 2 | 3}
            className={`${index === 1 ? "md:mt-32" : ""} ${index === 2 ? "lg:mt-16" : ""}`}
          >
            <StadiumTile stadium={stadium} />
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
