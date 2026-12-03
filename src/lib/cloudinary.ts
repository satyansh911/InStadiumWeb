/** Generic stadium photo used when a record has no image of its own. */
export const FALLBACK_IMAGE = "/images/stadium.jpg";

const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/;

/**
 * Returns a resized, auto-format Cloudinary URL. Works for full Cloudinary URLs
 * and bare public IDs; other URLs and local paths are returned unchanged.
 * Client-safe: no Cloudinary SDK needed.
 */
export function getOptimizedImageUrl(
  source: string | null | undefined,
  options: { width?: number; height?: number; crop?: string } = {}
) {
  if (!source) return FALLBACK_IMAGE;

  const transformations = [
    options.width && `w_${options.width}`,
    options.height && `h_${options.height}`,
    options.crop && `c_${options.crop}`,
    "f_auto",
    "q_auto",
  ]
    .filter(Boolean)
    .join(",");

  const match = source.match(CLOUDINARY_UPLOAD);
  if (match) {
    return `${match[1]}${transformations}/${match[2]}`;
  }

  if (source.startsWith("/") || source.startsWith("http")) {
    return source;
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  return cloudName ? `https://res.cloudinary.com/${cloudName}/image/upload/${transformations}/${source}` : FALLBACK_IMAGE;
}
