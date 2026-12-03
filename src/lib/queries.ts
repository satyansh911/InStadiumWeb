import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { coverImageOf } from "@/lib/content";
import { calculateDistance } from "@/lib/geo";

/** Plain, serialisable stadium summary for cards, lists and maps. */
export type StadiumCard = {
  id: string;
  name: string;
  city: string;
  state: string;
  capacity: number;
  builtYear: number;
  latitude: number | null;
  longitude: number | null;
  image: string | null;
  sports: string[];
};

export type SportCard = {
  id: string;
  name: string;
  description: string;
  stadiumCount: number;
  playerCount: number;
};

export const getStadiumCards = cache(async (): Promise<StadiumCard[]> => {
  const stadiums = await prisma.stadium.findMany({
    select: {
      id: true,
      name: true,
      city: true,
      state: true,
      capacity: true,
      builtYear: true,
      latitude: true,
      longitude: true,
      galleryImages: true,
      sportsPlayed: { select: { name: true }, orderBy: { name: "asc" } },
    },
    orderBy: { capacity: "desc" },
  });

  return stadiums.map(({ galleryImages, sportsPlayed, ...stadium }) => ({
    ...stadium,
    image: coverImageOf(galleryImages),
    sports: sportsPlayed.map((sport) => sport.name),
  }));
});

export const getSportCards = cache(async (): Promise<SportCard[]> => {
  const sports = await prisma.sport.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      _count: { select: { stadiums: true, players: true } },
    },
    orderBy: { name: "asc" },
  });

  return sports.map(({ _count, ...sport }) => ({
    ...sport,
    stadiumCount: _count.stadiums,
    playerCount: _count.players,
  }));
});

export const getSiteStats = cache(async () => {
  const [stadiums, sports, players] = await Promise.all([
    prisma.stadium.count(),
    prisma.sport.count(),
    prisma.player.count(),
  ]);
  return { stadiums, sports, players };
});

/** Other stadiums ordered by distance from the given one; empty if it has no coordinates. */
export async function getStadiumsNear(stadiumId: string, limit = 3) {
  const all = await getStadiumCards();
  const origin = all.find((stadium) => stadium.id === stadiumId);
  if (origin?.latitude == null || origin.longitude == null) return [];

  return all
    .filter((stadium) => stadium.id !== stadiumId && stadium.latitude != null && stadium.longitude != null)
    .map((stadium) => ({
      ...stadium,
      distanceKm: calculateDistance(origin.latitude!, origin.longitude!, stadium.latitude!, stadium.longitude!),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}
