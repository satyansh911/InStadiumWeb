import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { getStadiumCards } from "@/lib/queries";
import StadiumExplorer from "./StadiumExplorer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Stadiums",
  description: "Search India's iconic sports stadiums by name, city or sport, on a list or a map.",
};

export default async function StadiumsPage() {
  const stadiums = await getStadiumCards();
  const sports = [...new Set(stadiums.flatMap((stadium) => stadium.sports))].sort();

  return (
    <main className="min-h-screen bg-blush selection:bg-rose selection:text-blush text-plum">
      <Navbar />

      <section className="relative pt-48 pb-24 px-6 bg-plum overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-pinstripe-light" />
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <ScrollReveal>
            <h1 className="text-5xl md:text-7xl font-light text-blush mb-6 italic">
              Iconic <span className="not-italic font-normal">Arenas</span>
            </h1>
            <p className="text-blush/60 font-sans text-xs tracking-[0.4em] uppercase max-w-2xl mx-auto leading-loose">
              {stadiums.length} venues across India. Search by name, city or sport, or browse them on the map.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <StadiumExplorer stadiums={stadiums} sports={sports} />

      <Footer />
    </main>
  );
}
