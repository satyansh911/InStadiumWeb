/** Extracts the video ID from youtube.com/watch, youtu.be, /shorts/ and /embed/ URLs. */
export function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^(www|m)\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    }

    if (host === "youtube.com") {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      const [kind, id] = parsed.pathname.split("/").filter(Boolean);
      if ((kind === "shorts" || kind === "embed") && id) return id;
    }
  } catch {
    return null;
  }

  return null;
}

/** Embeddable player URL for YouTube links; other video URLs are returned unchanged. */
export function toEmbedUrl(url: string): string {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : url;
}
