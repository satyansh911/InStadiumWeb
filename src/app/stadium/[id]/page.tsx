import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import StadiumHero from "@/components/stadium/StadiumHero";
import GallerySection from "@/components/stadium/GallerySection";
import TimelineSection from "@/components/stadium/TimelineSection";
import MatchesSection from "@/components/stadium/MatchesSection";
import PlayersSection from "@/components/stadium/PlayersSection";
import StadiumTile from "@/components/stadium/StadiumTile";
import StadiumMapWrapper from "@/components/stadium/StadiumMapWrapper";
import Explore3DSection from "@/components/stadium/Explore3DSection";
import { galleryOf, timelineOf, upcomingMatchesOf } from "@/lib/content";
import { getStadiumsNear } from "@/lib/queries";

export const revalidate = 300;

const getStadium = cache((id: string) =>
  prisma.stadium.findUnique({
    where: { id },
    include: {
      sportsPlayed: { select: { name: true }, orderBy: { name: "asc" } },
      players: {
        select: { id: true, name: true, image: true, sport: { select: { name: true } } },
        orderBy: { name: "asc" },
      },
    },
  })
);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const stadium = await getStadium((await params).id);
  if (!stadium) return {};
  return {
    title: stadium.name,
    description: stadium.description,
  };
}

export default async function StadiumPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stadium = await getStadium(id);

  if (!stadium) {
    notFound();
  }

  const gallery = galleryOf(stadium.galleryImages);
  const sports = stadium.sportsPlayed.map((sport) => sport.name);
  const nearby = await getStadiumsNear(stadium.id);

  return (
    <main className="min-h-screen bg-blush selection:bg-rose selection:text-blush">
      <Navbar />

      <StadiumHero stadium={stadium} image={gallery[0]?.url ?? null} sports={sports} />

      <section className="py-24 px-6 md:px-12 max-w-4xl mx-auto">
        <ScrollReveal>
          <p className="text-2xl md:text-3xl font-light text-plum leading-relaxed text-center">{stadium.description}</p>
        </ScrollReveal>
      </section>

      <Explore3DSection stadiumId={stadium.id} stadiumName={stadium.name} />

      <GallerySection images={gallery} stadiumName={stadium.name} />

      <TimelineSection timeline={timelineOf(stadium.historyTimeline)} />

      <MatchesSection matches={upcomingMatchesOf(stadium.upcomingMatches)} />

      <PlayersSection players={stadium.players} />

      {stadium.latitude != null && stadium.longitude != null && (
        <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="mb-20">
            <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold block mb-4">Location</span>
            <h2 className="text-4xl md:text-6xl font-light text-plum leading-tight">
              Find your path to the <span className="italic">Arena</span>
            </h2>
          </div>
          <StadiumMapWrapper lat={stadium.latitude} lng={stadium.longitude} stadiumName={stadium.name} />
        </section>
      )}

      {nearby.length > 0 && (
        <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto border-t border-rose/10">
          <ScrollReveal className="mb-20">
            <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold block mb-4">Nearby</span>
            <h2 className="text-4xl md:text-6xl font-light text-plum">
              Stadiums Near <span className="italic">{stadium.name}</span>
            </h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {nearby.map((other, index) => (
              <ScrollReveal key={other.id} delay={(index % 3) as 0 | 1 | 2}>
                <StadiumTile stadium={other} distanceKm={other.distanceKm} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
