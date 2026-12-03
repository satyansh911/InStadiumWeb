import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PlayerHero from "@/components/player/PlayerHero";
import PlayerStory from "@/components/player/PlayerStory";
import PlayerTimeline from "@/components/player/PlayerTimeline";
import PlayerStadiums from "@/components/player/PlayerStadiums";
import ScrollReveal from "@/components/ScrollReveal";
import { careerOf, coverImageOf, statsOf, stringsOf } from "@/lib/content";

export const revalidate = 300;

const getPlayer = cache((id: string) =>
  prisma.player.findUnique({
    where: { id },
    include: {
      sport: { select: { name: true } },
      stadiumsPlayed: { select: { id: true, name: true, city: true, galleryImages: true }, orderBy: { name: "asc" } },
    },
  })
);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const player = await getPlayer((await params).id);
  if (!player) return {};
  return {
    title: player.name,
    description: player.bio?.split("\n")[0] ?? `${player.name}, ${player.sport.name}`,
  };
}

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = await getPlayer(id);

  if (!player) {
    notFound();
  }

  const achievements = stringsOf(player.achievements);
  const stadiums = player.stadiumsPlayed.map(({ galleryImages, ...stadium }) => ({
    ...stadium,
    image: coverImageOf(galleryImages),
  }));

  return (
    <main className="min-h-screen bg-blush selection:bg-rose selection:text-blush">
      <Navbar />

      <PlayerHero player={player} stats={statsOf(player.stats)} />

      <PlayerStory bio={player.bio} />

      <PlayerTimeline timeline={careerOf(player.careerTimeline)} />

      {stadiums.length > 0 && <PlayerStadiums stadiums={stadiums} playerName={player.name} />}

      {achievements.length > 0 && (
        <section className="py-32 bg-plum text-blush">
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="mb-20">
              <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-4 block">Hall of Fame</span>
              <h2 className="text-4xl md:text-6xl font-light">
                Honors & <span className="italic text-rose">Awards</span>
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {achievements.map((achievement, i) => (
                <ScrollReveal key={achievement} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
                  <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300">
                    <div className="w-10 h-10 rounded-full bg-rose/20 flex items-center justify-center mb-6">
                      <span className="text-rose font-sans text-xs font-bold">{i + 1}</span>
                    </div>
                    <p className="font-sans text-xs tracking-widest uppercase leading-loose text-blush/80">{achievement}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
