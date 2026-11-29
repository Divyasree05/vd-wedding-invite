import { readdir } from "node:fs/promises";
import path from "node:path";
import type { Photo } from "@/config/site";
import { SITE } from "@/config/site";

/**
 * The photo ribbon is whatever is in public/gallery. To change the photos,
 * add or delete files there and push: every deploy reads the folder again.
 *
 * - Any .jpg / .jpeg / .png / .webp / .avif works, straight off a phone or
 *   camera; the site makes the small web sizes itself (next/image).
 * - They show in filename order, so number them to choose the order:
 *   01-..., 02-..., 03-...
 * - The words after the number become the photo's description for screen
 *   readers: "03-hands-with-rings.jpg" -> "hands with rings".
 */
const DIR = path.join(process.cwd(), "public", "gallery");
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
const FALLBACK = { width: 1200, height: 1800 };

function describe(file: string): string {
  const words = file
    .replace(IMAGE, "")
    .replace(/^[\d\s._-]+/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return words || `${SITE.bride.short} and ${SITE.groom.short}`;
}

/** Width and height as the photo will be shown (phone photos are often stored sideways). */
async function sizeOf(file: string): Promise<{ width: number; height: number }> {
  try {
    const { default: sharp } = await import("sharp");
    const m = await sharp(file).metadata();
    if (!m.width || !m.height) return FALLBACK;
    const sideways = (m.orientation ?? 1) >= 5;
    return sideways ? { width: m.height, height: m.width } : { width: m.width, height: m.height };
  } catch {
    return FALLBACK;
  }
}

export async function getGalleryPhotos(): Promise<Photo[]> {
  let files: string[];
  try {
    files = (await readdir(DIR)).filter((f) => IMAGE.test(f) && !f.startsWith("."));
  } catch {
    return [];
  }
  files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
  return Promise.all(
    files.map(async (f) => {
      const src = `/gallery/${encodeURIComponent(f)}`;
      return { src, thumb: src, ...(await sizeOf(path.join(DIR, f))), alt: describe(f) };
    }),
  );
}
