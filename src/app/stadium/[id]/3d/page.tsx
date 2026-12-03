import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { upcomingMatchesOf } from "@/lib/content";
import { resolveVenueSpec, seatRefFrom } from "@/lib/venue3d/resolve";
import Venue3DClient from "@/components/stadium3d/Venue3DClient";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const spec = await resolveVenueSpec((await params).id);
  if (!spec) return {};
  return {
    title: `${spec.name} in 3D`,
    description: `Find your seat, the quickest gate and nearby facilities at ${spec.name} with the InStadium 3D venue guide.`,
  };
}

async function nextMatchFor(stadiumId: string) {
  try {
    const stadium = await prisma.stadium.findUnique({ where: { id: stadiumId }, select: { upcomingMatches: true } });
    const match = upcomingMatchesOf(stadium?.upcomingMatches)[0];
    return match ? { teams: match.teams, date: match.date } : null;
  } catch {
    return null;
  }
}

/**
 * 3D venue guide. Query params (all optional), used by the mobile app:
 *   stand, level, block, row, seat — open with this seat selected
 *   embed=1 — hide site navigation (for the in-app WebView)
 *   autoplay=walk|seat — start the walk-to-seat or seat view straight away
 */
export default async function Stadium3DPage({ params, searchParams }: Props) {
  const { id } = await params;
  const spec = await resolveVenueSpec(id);
  if (!spec) notFound();

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }
  const autoplay = query.get("autoplay");

  return (
    <main>
      <Venue3DClient
        spec={spec}
        initialSeat={seatRefFrom(query)}
        embed={query.get("embed") === "1"}
        autoplay={autoplay === "walk" || autoplay === "seat" ? autoplay : null}
        nextMatch={await nextMatchFor(spec.id)}
      />
    </main>
  );
}
