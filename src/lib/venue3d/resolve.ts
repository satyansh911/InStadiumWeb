import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { findCuratedSpec, genericSpec, toVenueSport } from "./venues";
import type { SeatRef, VenueSpec } from "./types";

/**
 * Finds the 3D venue spec for a stadium id.
 *
 * 1. A curated spec matching the id (or one of its aliases) is used directly.
 * 2. Otherwise the stadium is loaded from the database and matched to a
 *    curated spec by name, or given a generated layout from its sport and
 *    capacity.
 * When the database knows the stadium's capacity, the layout is calibrated
 * to that number.
 */
export const resolveVenueSpec = cache(async (stadiumId: string): Promise<VenueSpec | null> => {
  const curated = findCuratedSpec(stadiumId);

  let stadium: { id: string; name: string; city: string; capacity: number; sportsPlayed: { name: string }[] } | null = null;
  const load = () =>
    prisma.stadium.findUnique({
      where: { id: stadiumId },
      select: { id: true, name: true, city: true, capacity: true, sportsPlayed: { select: { name: true } } },
    });
  try {
    // One retry: a serverless database (e.g. Neon) can time out on the first connection while waking up
    stadium = await load().catch(load);
  } catch (error) {
    // A curated venue can still be shown without the database
    if (!curated) throw error;
    console.warn(`3D venue: database unavailable, using curated spec for ${stadiumId}:`, (error as Error).message);
  }

  const base = curated ?? (stadium ? findCuratedSpec(stadium.name) : null);
  if (base) {
    const capacity = stadium && stadium.capacity > 200 ? stadium.capacity : base.capacity;
    // Keep the id from the URL: the database may use an alias such as "wankhede-stadium"
    return { ...base, id: stadium?.id ?? stadiumId, capacity };
  }
  if (!stadium) return null;

  return genericSpec({
    id: stadium.id,
    name: stadium.name,
    city: stadium.city,
    sport: toVenueSport(stadium.sportsPlayed[0]?.name),
    capacity: stadium.capacity,
  });
});

/** Reads a seat reference from query params: stand, level, block, row, seat */
export function seatRefFrom(params: URLSearchParams): SeatRef | null {
  const stand = params.get("stand");
  const block = params.get("block");
  const level = Number(params.get("level"));
  const row = Number(params.get("row"));
  const seat = Number(params.get("seat"));
  if (!stand || !block || !Number.isInteger(level) || !Number.isInteger(row) || !Number.isInteger(seat)) return null;
  return { stand, level, block: block.toUpperCase(), row, seat };
}
