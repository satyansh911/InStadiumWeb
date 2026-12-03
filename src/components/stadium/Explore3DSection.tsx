import Link from "next/link";
import { Box, DoorOpen, Eye, Footprints } from "lucide-react";
import ScrollReveal from "../ScrollReveal";

const FEATURES = [
  { icon: Footprints, title: "Walk to your seat", text: "Enter your block, row and seat and follow the route from the gate." },
  { icon: DoorOpen, title: "Pick the quickest gate", text: "Compare walking time with simulated queues at every gate." },
  { icon: Eye, title: "View from your seat", text: "See the field from where you'll be sitting before you book." },
];

/** Call to action on the stadium page linking to the 3D venue guide */
export default function Explore3DSection({ stadiumId, stadiumName }: { stadiumId: string; stadiumName: string }) {
  return (
    <section className="px-6 py-24 md:px-12">
      <ScrollReveal>
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-plum p-10 text-blush md:p-16">
          <div className="bg-pinstripe-light pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="mb-4 block font-sans text-[10px] font-bold uppercase tracking-[0.4em] text-peach">New · 3D venue guide</span>
              <h2 className="text-4xl font-light leading-tight md:text-6xl">
                Step inside <span className="italic">{stadiumName}</span>
              </h2>
              <p className="mt-6 max-w-lg font-sans text-sm leading-relaxed text-blush/70">
                An interactive 3D model of the venue with every stand, block and seat. Find your seat, the quickest gate in, and the nearest food and
                restrooms.
              </p>
              <Link
                href={`/stadium/${stadiumId}/3d`}
                className="mt-10 inline-flex items-center gap-3 rounded-2xl bg-blush px-8 py-4 font-sans text-xs font-bold uppercase tracking-[0.3em] text-plum transition-colors duration-500 hover:bg-rose hover:text-blush"
              >
                <Box size={16} /> Explore in 3D
              </Link>
            </div>
            <ul className="space-y-6">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-5 rounded-2xl border border-blush/10 bg-blush/5 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-xl">{title}</p>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-blush/60">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
