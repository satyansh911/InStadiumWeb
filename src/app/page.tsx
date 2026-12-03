import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturedStadiums from "@/components/FeaturedStadiums";
import SportsGrid from "@/components/stadium/SportsGrid";
import NearbyStadiums from "@/components/stadium/NearbyStadiums";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { getSportCards, getStadiumCards } from "@/lib/queries";

// Content changes rarely, so serve a cached page and refresh it every 5 minutes
export const revalidate = 300;

export default async function Home() {
  const [stadiums, sports] = await Promise.all([getStadiumCards(), getSportCards()]);

  return (
    <main className="min-h-screen selection:bg-rose selection:text-blush">
      <Navbar />
      <HeroSection />

      <SportsGrid sports={sports} />

      <ScrollReveal>
        <section className="w-full bg-peach/30 py-32 px-6 flex items-center justify-center border-b border-rose/15">
          <p className="text-xl md:text-3xl max-w-4xl text-center leading-relaxed font-light text-plum/85">
            Discover India&apos;s most <span className="italic">iconic sporting arenas</span>, with their history,
            legends, upcoming matches and interactive rulebooks for every sport.
          </p>
        </section>
      </ScrollReveal>

      <FeaturedStadiums stadiums={stadiums.slice(0, 3)} />

      <NearbyStadiums stadiums={stadiums} />

      <Footer />
    </main>
  );
}
