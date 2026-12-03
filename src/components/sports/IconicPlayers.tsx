import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "../ScrollReveal";
import { Trophy } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/cloudinary";

type PlayerSummary = { id: string; name: string; image: string | null; country: string; achievements: string[] };

export default function IconicPlayers({ players, sportName }: { players: PlayerSummary[]; sportName: string }) {
  if (players.length === 0) return null;

  return (
    <section className="py-24 bg-plum">
      <div className="max-w-7xl mx-auto px-6">
        <ScrollReveal className="mb-20">
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold mb-4 block">Legends</span>
          <h2 className="text-4xl md:text-6xl font-light text-blush">
            Iconic <span className="italic">{sportName}</span> Athletes
          </h2>
          <div className="w-20 h-1 bg-rose mt-8 rounded-full" />
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
          {players.map((player, idx) => (
            <ScrollReveal key={player.id} delay={((idx % 3) + 1) as 1 | 2 | 3}>
              <Link href={`/player/${player.id}`} className="group relative block">
                <div className="relative aspect-[3/4] rounded-[2.5rem] overflow-hidden mb-8 shadow-2xl shadow-black/30">
                  <Image
                    src={getOptimizedImageUrl(player.image, { width: 600, height: 800, crop: "fill" })}
                    alt={player.name}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-plum/80 via-transparent to-transparent opacity-60" />
                </div>

                <div className="space-y-6 px-4">
                  <div>
                    <h4 className="text-3xl font-light text-blush group-hover:text-rose transition-colors duration-300 italic">
                      {player.name}
                    </h4>
                    <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-blush/40 mt-1 font-bold">
                      {player.country} &bull; {sportName}
                    </p>
                  </div>

                  {player.achievements.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {player.achievements.map((achievement) => (
                        <div key={achievement} className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                          <Trophy size={10} className="text-rose" />
                          <span className="font-sans text-[9px] tracking-widest uppercase text-blush/60">{achievement}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
