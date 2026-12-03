import ScrollReveal from "../ScrollReveal";
import { Ticket } from "lucide-react";
import type { Match } from "@/lib/content";

function formatDay(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric" });
}

function formatMonth(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { month: "short" });
}

/** Upcoming fixtures at this stadium, with a link to search for tickets. */
export default function MatchesSection({ matches }: { matches: Match[] }) {
  if (matches.length === 0) return null;

  return (
    <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto">
      <ScrollReveal className="mb-20 border-b border-rose/10 pb-12">
        <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-rose font-bold block mb-4">Fixtures</span>
        <h2 className="text-4xl md:text-6xl font-light text-plum">
          Upcoming <span className="italic">Matches</span>
        </h2>
        <p className="mt-4 font-sans text-xs text-plum/50">Sample fixtures for this demo. Check the official ticketing partner for confirmed schedules.</p>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-12">
        {matches.map((match, i) => (
          <ScrollReveal key={`${match.date}-${match.teams}`} delay={((i % 3) + 1) as 1 | 2 | 3}>
            <div className="group relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-12 bg-blush border border-rose/5 rounded-[2rem] hover:border-rose/20 transition-all duration-700 hover:shadow-2xl hover:shadow-rose/10">
              <div className="lg:col-span-3 flex flex-col items-center lg:items-start">
                <time
                  dateTime={match.date}
                  className="flex flex-col items-center justify-center w-24 h-24 rounded-2xl bg-plum text-blush shadow-xl group-hover:bg-rose transition-colors duration-500"
                >
                  <span className="text-3xl font-serif italic leading-none">{formatDay(match.date)}</span>
                  <span className="text-[10px] uppercase tracking-widest mt-1 opacity-60">{formatMonth(match.date)}</span>
                </time>
              </div>

              <div className="lg:col-span-6 text-center lg:text-left">
                {match.tournament && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose/10 text-[9px] font-sans tracking-[0.2em] uppercase text-rose font-bold mb-4">
                    {match.tournament}
                  </div>
                )}
                <h3 className="text-3xl md:text-5xl font-light text-plum">{match.teams}</h3>
              </div>

              <div className="lg:col-span-3 flex justify-center lg:justify-end">
                <a
                  href={
                    match.bookingUrl ||
                    `https://in.bookmyshow.com/explore/search?searchQuery=${encodeURIComponent(`${match.teams} ${match.tournament ?? ""}`.trim())}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-10 py-5 bg-plum text-blush rounded-2xl flex items-center gap-4 font-sans text-xs uppercase tracking-[0.3em] hover:bg-rose transition-all duration-500 shadow-xl"
                >
                  <Ticket size={16} className="text-rose group-hover:text-blush" />
                  {match.bookingUrl ? "Book Tickets" : "Find Tickets"}
                </a>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
