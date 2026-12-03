import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import SportHero from "@/components/sports/SportHero";
import HistoryTimeline from "@/components/sports/HistoryTimeline";
import Rulebook from "@/components/stadium/Rulebook";
import AffiliatedStadiums from "@/components/sports/AffiliatedStadiums";
import IconicPlayers from "@/components/sports/IconicPlayers";
import { SPORT_GUIDES } from "@/lib/sports-data";
import { getStadiumCards } from "@/lib/queries";
import { stringsOf } from "@/lib/content";

export const revalidate = 300;

const getSport = cache((id: string) =>
  prisma.sport.findUnique({
    where: { id },
    include: {
      stadiums: { select: { id: true } },
      players: {
        select: { id: true, name: true, image: true, country: true, achievements: true },
        orderBy: { name: "asc" },
      },
    },
  })
);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const sport = await getSport((await params).id);
  if (!sport) return {};
  return { title: sport.name, description: SPORT_GUIDES[sport.id]?.description ?? sport.description };
}

export default async function SportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sport = await getSport(id);

  if (!sport) {
    notFound();
  }

  const guide = SPORT_GUIDES[sport.id];
  const stadiumIds = new Set(sport.stadiums.map((stadium) => stadium.id));
  const stadiums = (await getStadiumCards()).filter((stadium) => stadiumIds.has(stadium.id));
  const players = sport.players.map((player) => ({ ...player, achievements: stringsOf(player.achievements) }));

  return (
    <main className="min-h-screen bg-blush selection:bg-rose selection:text-blush">
      <Navbar />

      <SportHero name={sport.name} description={guide?.longDescription ?? sport.description} tags={guide?.tags ?? []} />

      {guide && guide.history.length > 0 && <HistoryTimeline events={guide.history} />}

      {guide && guide.rulebook.length > 0 && (
        <section className="py-24 bg-peach/30 border-y border-rose/5">
          <div className="max-w-7xl mx-auto px-6">
            <ScrollReveal className="mb-20">
              <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-4 block">Regulations</span>
              <h2 className="text-4xl md:text-6xl font-light text-plum">
                The Interactive <span className="italic">Rulebook</span>
              </h2>
              <div className="w-20 h-1 bg-rose mt-8 rounded-full" />
            </ScrollReveal>

            <div className="lg:max-w-5xl mx-auto">
              <Rulebook sportName={sport.name} rules={guide.rulebook} fullVideoGuide={guide.fullVideoGuide} />
            </div>
          </div>
        </section>
      )}

      <AffiliatedStadiums stadiums={stadiums} sportName={sport.name} />

      <IconicPlayers players={players} sportName={sport.name} />

      {guide?.federationUrl && (
        <section className="py-32 px-6 bg-blush text-center overflow-hidden relative">
          <div className="absolute inset-0 opacity-[0.03] bg-pinstripe-dark pointer-events-none" />
          <ScrollReveal>
            <div className="max-w-4xl mx-auto space-y-12">
              <h3 className="text-4xl md:text-7xl font-light text-plum leading-[1.1]">
                Witness the <span className="italic">passion</span> on India&apos;s grandest stages.
              </h3>
              <a
                href={guide.federationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex px-10 py-4 border border-plum/10 text-plum rounded-full font-sans text-xs tracking-[0.3em] uppercase hover:bg-plum hover:text-blush transition-all duration-500 items-center gap-3 group"
              >
                Visit the National Federation
                <ExternalLink size={14} className="text-rose/40 group-hover:text-blush/60 transition-colors" />
              </a>
            </div>
          </ScrollReveal>
        </section>
      )}

      <Footer />
    </main>
  );
}
