/**
 * Virtual camera for the intro.
 *
 * The intro is modelled as a real (tiny) 3D scene and projected by hand every frame:
 *
 *   - the parchment "wall" and the IEDC BOOTCAMP lettering live on the plane z = 0
 *   - the letter O is a hollow ring on that plane; its hole continues backwards as a
 *     golden tunnel `depth` units deep (the thickness of the 3D letter)
 *   - the landing page waits further back, centred on the O
 *
 * Camera position (x, y, z) moves forward; every element is scaled by P / distance
 * about the vanishing point. Doing the projection ourselves (instead of CSS translateZ)
 * lets the camera pass *through* planes without browser 3D clipping glitches and keeps
 * SVG geometry crisp at any scale.
 */

export const P = 1000; // focal length (px of "depth" that equals a 1:1 scale)
export const NEAR = 2; // near clip distance

export type Viewport = { w: number; h: number; cx: number; cy: number; diag: number };
export type Camera = { x: number; y: number; z: number };
export type OGeometry = {
  ox: number; // centre of the O (world = initial screen coordinates)
  oy: number;
  rx: number; // outer radii
  ry: number;
  ix: number; // hollow (inner) radii
  iy: number;
  ex: number; // extrusion offset (px, downward) of the maroon body
  fs: number; // font-size of the title line, for proportional details
};

export type Projected = { s: number; x: number; y: number };

export function viewport(): Viewport {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return { w, h, cx: w / 2, cy: h / 2, diag: Math.hypot(w, h) / 2 };
}

/** Scale for an object `zd` units behind the z = 0 plane. Returns 0 if behind the camera. */
export function scaleAt(zd: number, cam: Camera) {
  const dist = P + zd - cam.z;
  return dist <= NEAR ? 0 : P / dist;
}

export function project(zd: number, wx: number, wy: number, cam: Camera, vp: Viewport): Projected | null {
  const s = scaleAt(zd, cam);
  if (!s) return null;
  return { s, x: vp.cx + (wx - cam.x) * s, y: vp.cy + (wy - cam.y) * s };
}

/** CSS transform that places a full-viewport layer (origin 0 0) on plane `zd`, offset by (dx, dy) in world space. */
export function layerTransform(zd: number, cam: Camera, vp: Viewport, dx = 0, dy = 0) {
  const s = scaleAt(zd, cam);
  if (!s) return null;
  const tx = vp.cx + (dx - cam.x) * s;
  const ty = vp.cy + (dy - cam.y) * s;
  return { s, css: `translate3d(${tx}px, ${ty}px, 0) scale(${s})` };
}

const f = (n: number) => (Math.abs(n) > 1e6 ? Math.sign(n) * 1e6 : n).toFixed(2);

export function ellipsePath(x: number, y: number, rx: number, ry: number) {
  return `M${f(x - rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 1 0 ${f(x + rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 1 0 ${f(x - rx)} ${f(y)}Z`;
}

/** Ring between two (possibly non-concentric) ellipses — use with fill-rule="evenodd". */
export function annulusPath(
  outer: { x: number; y: number; rx: number; ry: number },
  inner: { x: number; y: number; rx: number; ry: number },
) {
  return ellipsePath(outer.x, outer.y, outer.rx, outer.ry) + ellipsePath(inner.x, inner.y, inner.rx, inner.ry);
}

/** Open elliptical arc between two angles (degrees, 0 = +x, clockwise on screen). */
export function arcPath(x: number, y: number, rx: number, ry: number, a0: number, a1: number) {
  const r = Math.PI / 180;
  const p0 = [x + rx * Math.cos(a0 * r), y + ry * Math.sin(a0 * r)];
  const p1 = [x + rx * Math.cos(a1 * r), y + ry * Math.sin(a1 * r)];
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${f(p0[0])} ${f(p0[1])}A${f(rx)} ${f(ry)} 0 ${large} 1 ${f(p1[0])} ${f(p1[1])}`;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
