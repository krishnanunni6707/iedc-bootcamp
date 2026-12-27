import { readdirSync } from "node:fs";
import path from "node:path";

export type GalleryPhoto = { src: string; alt: string };

const FOLDER = "public/assets/gallery";

/**
 * Every image in `public/assets/gallery`, in file-name order (read at build time).
 * The file name becomes the description: `01-team-pitch.jpg` reads "team pitch".
 */
export function getGalleryPhotos(): GalleryPhoto[] {
  return readdirSync(path.join(process.cwd(), FOLDER))
    .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((f) => ({
      src: `/assets/gallery/${encodeURIComponent(f)}`,
      alt: f.replace(/\.\w+$/, "").replace(/^\d+/, "").replace(/[-_]+/g, " ").trim() || "Past IEDC bootcamp",
    }));
}
