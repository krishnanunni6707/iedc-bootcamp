/**
 * The official IEDC BOOTCAMP title artwork.
 *  - `src`        : full artwork (background removed)
 *  - `portalSrc`  : identical, but the hollow of the first O in BOOTCAMP is transparent,
 *                   so the intro camera can fly through it
 * `hole` is measured in source pixels (see width/height) and drives the intro camera.
 * If the artwork is replaced, re-measure the hole.
 */
export const titleArt = {
  src: "/assets/title/iedc-bootcamp-title.webp",
  portalSrc: "/assets/title/iedc-bootcamp-title-portal.webp",
  alt: "IEDC Bootcamp",
  width: 1448,
  height: 680,
  hole: { cx: 397, cy: 432.7, rx: 35.5, ry: 47 },
} as const;
