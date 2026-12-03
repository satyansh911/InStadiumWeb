/**
 * Helpers for the JSON columns on Stadium and Player. The data is stored as
 * loosely shaped JSON, so every reader goes through these guards.
 */

export type GalleryImage = { url: string; caption?: string };
export type TimelineItem = {
  year: string | number;
  title?: string;
  event: string;
  thumbnail?: string;
  videoUrl?: string;
  type?: string;
};
export type Match = { teams: string; date: string; tournament?: string; bookingUrl?: string };
export type Stat = { label: string; value: string };
export type CareerEvent = { year: string | number; event: string };

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function galleryOf(value: unknown): GalleryImage[] {
  return asArray(value).flatMap((item) => {
    if (typeof item === "string" && item) return [{ url: item }];
    if (isRecord(item) && typeof item.url === "string" && item.url) {
      return [{ url: item.url, caption: typeof item.caption === "string" ? item.caption : undefined }];
    }
    return [];
  });
}

export function coverImageOf(galleryImages: unknown): string | null {
  return galleryOf(galleryImages)[0]?.url ?? null;
}

export function timelineOf(value: unknown): TimelineItem[] {
  return asArray(value).filter(
    (item): item is TimelineItem => isRecord(item) && typeof item.event === "string" && item.year != null
  );
}

/** Upcoming matches only (today or later), soonest first. */
export function upcomingMatchesOf(value: unknown): Match[] {
  const today = new Date().toISOString().slice(0, 10);
  return asArray(value)
    .filter(
      (item): item is Match =>
        isRecord(item) && typeof item.teams === "string" && typeof item.date === "string" && item.date >= today
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function statsOf(value: unknown): Stat[] {
  return asArray(value).filter(
    (item): item is Stat => isRecord(item) && typeof item.label === "string" && item.value != null
  );
}

export function stringsOf(value: unknown): string[] {
  return asArray(value).filter((item): item is string => typeof item === "string" && item.length > 0);
}

export function careerOf(value: unknown): CareerEvent[] {
  return asArray(value).filter(
    (item): item is CareerEvent => isRecord(item) && typeof item.event === "string" && item.year != null
  );
}
