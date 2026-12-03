import ScrollReveal from "../ScrollReveal";
import Image from "next/image";
import Link from "next/link";
import { getOptimizedImageUrl } from "@/lib/cloudinary";

type PlayerSummary = { id: string; name: string; image: string | null; sport: { name: string } };

export default function PlayersSection({ players }: { players: PlayerSummary[] }) {
  if (players.length === 0) return null;

  return (
    <section className="py-32 bg-plum overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal className="mb-24">
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold block mb-4">Played Here</span>
          <h2 className="text-4xl md:text-6xl font-light text-blush">
            Iconic <span className="italic text-rose">Figures</span>
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-16">
          {players.map((player, i) => (
            <ScrollReveal key={player.id} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
              <Link href={`/player/${player.id}`} className="group block">
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden mb-8 shadow-2xl transition-all duration-700 group-hover:-translate-y-4">
                  <Image
                    src={getOptimizedImageUrl(player.image, { width: 600, height: 800, crop: "fill" })}
                    alt={player.name}
                    fill
                    unoptimized
                    className="object-cover saturate-0 group-hover:saturate-100 transition-all duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-plum via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-500" />
                  <div className="absolute inset-4 border border-blush/10 rounded-2xl pointer-events-none group-hover:border-rose/40 transition-colors duration-500" />
                </div>

                <div className="text-center">
                  <span className="font-sans text-[9px] tracking-[0.3em] uppercase text-rose font-bold block mb-2">
                    {player.sport.name}
                  </span>
                  <h3 className="text-2xl font-light text-blush tracking-wide group-hover:italic transition-all duration-500">
                    {player.name}
                  </h3>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
