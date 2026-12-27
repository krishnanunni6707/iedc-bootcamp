"use client";

import {
  annulusPath,
  arcPath,
  ellipsePath,
  NEAR,
  P,
  project,
  scaleAt,
  type Camera,
  type OGeometry,
  type Viewport,
} from "./CameraScene";

export const SLICES = 18;
export const PARTICLES = 44;
/** Thickness of the 3D letter, i.e. length of the golden tunnel (in camera units). */
export const DEPTH = 620;

export type PortalEls = {
  svg: SVGSVGElement | null;
  group: SVGGElement | null;
  tunnel: (SVGPathElement | null)[];
  glow: SVGEllipseElement | null;
  extrude: SVGPathElement | null;
  face: SVGPathElement | null;
  rim: SVGPathElement | null;
  shine: SVGPathElement | null;
  particles: (SVGLineElement | null)[];
  grads: (SVGRadialGradientElement | null)[];
};

export function createPortalEls(): PortalEls {
  return { svg: null, group: null, tunnel: [], glow: null, extrude: null, face: null, rim: null, shine: null, particles: [], grads: [] };
}

/* Deterministic pseudo-random particle field inside the O's hollow */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(1337);
const particleField = Array.from({ length: PARTICLES }, () => ({
  a: rand() * Math.PI * 2,
  r: 0.25 + rand() * 0.68,
  z: rand(), // normalised depth, mapped at render time
  w: 0.6 + rand() * 0.8,
}));

/* Tunnel shading: each ring is lit on its inner edge and falls into shadow toward the
   camera, giving the hollow a ribbed, burnished-gold 3D look. Every 5th ring is a maroon
   ornamental band with gold beading. */
const isBand = (k: number) => k % 5 === 4;
const slicePalette = Array.from({ length: SLICES }, (_, k) => {
  if (isBand(k)) return { light: "#b8262d", base: "#7c0b11", dark: "#3a0306" };
  const t = k / (SLICES - 1);
  const alt = k % 2 === 0 ? 0 : -14;
  const c = (r: number, g: number, b: number) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
  return {
    light: c(255, 236 - t * 40 + alt, 160 - t * 60),
    base: c(244 - t * 40 + alt, 176 - t * 56 + alt, 30),
    dark: c(150 - t * 40, 80 - t * 30, 6),
  };
});

type ElKey = Exclude<keyof PortalEls, "tunnel" | "particles" | "grads">;
type ListKey = "tunnel" | "particles" | "grads";
/** Callback the parent provides so the SVG can hand over its nodes for per-frame updates. */
export type PortalBinder = {
  one: (key: ElKey, el: Element | null) => void;
  many: (key: ListKey, i: number, el: Element | null) => void;
};

export function bindPortalEls(target: PortalEls): PortalBinder {
  return {
    one: (key, el) => {
      (target as Record<ElKey, Element | null>)[key] = el;
    },
    many: (key, i, el) => {
      (target[key] as (Element | null)[])[i] = el;
    },
  };
}

export function PortalSvg({ bind }: { bind: PortalBinder }) {
  return (
    <svg
      ref={(el) => bind.one("svg", el)}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="portal-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6C2" />
          <stop offset="0.18" stopColor="#FFE066" />
          <stop offset="0.42" stopColor="#F9B900" />
          <stop offset="0.62" stopColor="#E79A0C" />
          <stop offset="0.8" stopColor="#FFD23F" />
          <stop offset="1" stopColor="#B86C08" />
        </linearGradient>
        {slicePalette.map((p, k) => (
          <radialGradient
            key={k}
            id={`tun-${k}`}
            gradientUnits="userSpaceOnUse"
            ref={(el) => bind.many("grads", k, el)}
          >
            <stop offset="0.8" stopColor={p.light} />
            <stop offset="0.9" stopColor={p.base} />
            <stop offset="1" stopColor={p.dark} />
          </radialGradient>
        ))}
        <radialGradient id="portal-glow">
          <stop offset="0" stopColor="#FFFBEA" />
          <stop offset="0.55" stopColor="#FFE39A" />
          <stop offset="1" stopColor="#F9B900" />
        </radialGradient>
      </defs>
      <g
        ref={(el) => bind.one("group", el)}
      >
        {Array.from({ length: SLICES }, (_, i) => SLICES - 1 - i).map((k) => (
          <path
            key={k}
            ref={(el) => bind.many("tunnel", k, el)}
            fill={`url(#tun-${k})`}
            fillRule="evenodd"
            stroke={isBand(k) ? "#F9B900" : "#FFE08A"}
            strokeOpacity={isBand(k) ? 0.95 : 0.3}
            strokeWidth={isBand(k) ? 3 : 0.8}
            strokeDasharray={isBand(k) ? "0.1 10" : undefined}
            strokeLinecap="round"
          />
        ))}
        <ellipse
          ref={(el) => bind.one("glow", el)}
          fill="url(#portal-glow)"
        />
        {particleField.map((_, i) => (
          <line
            key={i}
            ref={(el) => bind.many("particles", i, el)}
            stroke={i % 3 ? "#FFE27A" : "#FFF8DC"}
            strokeLinecap="round"
          />
        ))}
        <path
          ref={(el) => bind.one("extrude", el)}
          fill="#7a0b10"
          fillRule="evenodd"
          stroke="#57050B"
        />
        <path
          ref={(el) => bind.one("face", el)}
          fill="url(#portal-gold)"
          fillRule="evenodd"
          stroke="#B86C08"
        />
        <path
          ref={(el) => bind.one("rim", el)}
          fill="none"
          stroke="#FFF1B0"
          strokeOpacity={0.7}
        />
        <path
          ref={(el) => bind.one("shine", el)}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.6}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export type PortalFrame = {
  cam: Camera;
  /** 0..1 entrance progress of the O itself (scale/lift/opacity during the title reveal) */
  oIn: number;
  glow: number;
  extrude: number;
  streak: number;
  /** z of the landing page plane */
  landingZ: number;
  /** false while the portal is transparent: only the geometry is returned, nothing is drawn */
  visible: boolean;
  /** draw the vector O face (false when the title artwork provides the ring) */
  face?: boolean;
};

export type PortalResult = {
  faceScale: number; // scale of the z = 0 plane, 0 if passed
  holeX: number;
  holeY: number;
  holeRx: number;
  holeRy: number;
  landing: { s: number; x: number; y: number };
};

const hide = (el: Element | null | undefined) => el?.setAttribute("visibility", "hidden");
const show = (el: Element | null | undefined) => el?.setAttribute("visibility", "visible");

export function renderPortal(els: PortalEls, geo: OGeometry, vp: Viewport, fr: PortalFrame): PortalResult {
  const { cam } = fr;
  const limit = vp.diag * 1.6;

  /* ---- entrance transform of the O (pop-in like the other letters) ---- */
  const k = 0.55 + 0.45 * fr.oIn;
  const lift = (1 - fr.oIn) * geo.fs * 0.5;
  if (els.group) {
    if (fr.oIn < 1) {
      const c = project(0, geo.ox, geo.oy, cam, vp)!;
      els.group.setAttribute("transform", `translate(${c.x} ${c.y + lift}) scale(${k}) translate(${-c.x} ${-c.y})`);
      els.group.setAttribute("opacity", String(Math.min(1, fr.oIn * 1.4)));
    } else {
      els.group.removeAttribute("transform");
      els.group.setAttribute("opacity", "1");
    }
  }

  /* ---- golden tunnel: annuli between successive cross-sections of the hollow ---- */
  for (let i = 0; fr.visible && i < SLICES; i++) {
    const el = els.tunnel[i];
    if (!el) continue;
    const za = (DEPTH * i) / SLICES;
    const zb = (DEPTH * (i + 1)) / SLICES;
    const pb = project(zb, geo.ox, geo.oy, cam, vp);
    if (!pb || geo.ix * pb.s > limit) {
      hide(el);
      continue;
    }
    let pa = project(za, geo.ox, geo.oy, cam, vp);
    if (!pa) {
      const s = P / NEAR;
      pa = { s, x: vp.cx + (geo.ox - cam.x) * s, y: vp.cy + (geo.oy - cam.y) * s };
    }
    const orx = geo.ix * pa.s;
    const ory = geo.iy * pa.s;
    el.setAttribute(
      "d",
      annulusPath({ x: pa.x, y: pa.y, rx: orx, ry: ory }, { x: pb.x, y: pb.y, rx: geo.ix * pb.s, ry: geo.iy * pb.s }),
    );
    const g = els.grads[i];
    if (g) {
      // elliptical gradient spanning this ring, focused on the far (inner) opening
      const ratio = Math.min(0.985, pb.s / pa.s);
      const k2 = ory / orx;
      g.setAttribute("cx", pa.x.toFixed(2));
      g.setAttribute("cy", pa.y.toFixed(2));
      g.setAttribute("r", orx.toFixed(2));
      g.setAttribute("fx", pb.x.toFixed(2));
      g.setAttribute("fy", (pa.y + (pb.y - pa.y) / k2).toFixed(2));
      g.setAttribute("gradientTransform", `translate(0 ${(pa.y * (1 - k2)).toFixed(2)}) scale(1 ${k2.toFixed(5)})`);
      const stops = g.children;
      stops[0].setAttribute("offset", ratio.toFixed(4));
      stops[1].setAttribute("offset", (ratio + (1 - ratio) * 0.45).toFixed(4));
    }
    show(el);
  }

  /* ---- light at the end of the tunnel ---- */
  const exit = project(DEPTH, geo.ox, geo.oy, cam, vp);
  if (fr.visible && els.glow) {
    if (exit && fr.glow > 0.001) {
      els.glow.setAttribute("cx", String(exit.x));
      els.glow.setAttribute("cy", String(exit.y));
      els.glow.setAttribute("rx", String(geo.ix * exit.s * 1.01));
      els.glow.setAttribute("ry", String(geo.iy * exit.s * 1.01));
      els.glow.setAttribute("opacity", fr.glow.toFixed(3));
      show(els.glow);
    } else hide(els.glow);
  }

  /* ---- golden motes streaking past the camera ---- */
  const span = fr.landingZ - 40;
  if (fr.visible) particleField.forEach((p, i) => {
    const el = els.particles[i];
    if (!el) return;
    if (fr.streak < 0.01) return hide(el);
    const z = 40 + p.z * span;
    const wx = geo.ox + Math.cos(p.a) * p.r * geo.ix;
    const wy = geo.oy + Math.sin(p.a) * p.r * geo.iy;
    const head = project(z, wx, wy, cam, vp);
    const tail = project(z + 34, wx, wy, cam, vp);
    if (!head || !tail || head.s > 60) return hide(el);
    el.setAttribute("x1", String(tail.x));
    el.setAttribute("y1", String(tail.y));
    el.setAttribute("x2", String(head.x));
    el.setAttribute("y2", String(head.y));
    el.setAttribute("stroke-width", String(Math.min(5, 0.8 + head.s * 0.35) * p.w));
    el.setAttribute("opacity", String(fr.streak * Math.min(1, head.s * 0.6)));
    show(el);
  });

  /* ---- the front face of the O (z = 0) ---- */
  const face = project(0, geo.ox, geo.oy, cam, vp);
  let holeRx = 0;
  let holeRy = 0;
  if (face && geo.ix * face.s < limit && fr.face === false) {
    [els.face, els.rim, els.shine, els.extrude].forEach(hide);
    holeRx = geo.ix * face.s * 1.03;
    holeRy = geo.iy * face.s * 1.03;
  } else if (face && geo.ix * face.s < limit) {
    const { s, x, y } = face;
    els.face?.setAttribute(
      "d",
      annulusPath({ x, y, rx: geo.rx * s, ry: geo.ry * s }, { x, y, rx: geo.ix * s, ry: geo.iy * s }),
    );
    els.face?.setAttribute("stroke-width", String(Math.min(6, 1.4 * s)));
    els.rim?.setAttribute("d", ellipsePath(x, y, geo.ix * s, geo.iy * s));
    els.rim?.setAttribute("stroke-width", String(Math.min(10, 1.6 * s)));
    const mx = ((geo.rx + geo.ix) / 2) * s;
    const my = ((geo.ry + geo.iy) / 2) * s;
    els.shine?.setAttribute("d", arcPath(x, y, mx, my, 192, 248));
    els.shine?.setAttribute("stroke-width", String((geo.rx - geo.ix) * 0.26 * s));
    [els.face, els.rim, els.shine].forEach(show);

    const ex = project(0, geo.ox, geo.oy + geo.ex, cam, vp)!;
    if (fr.extrude > 0.01) {
      els.extrude?.setAttribute(
        "d",
        annulusPath(
          { x: ex.x, y: ex.y, rx: geo.rx * 1.035 * s, ry: geo.ry * 1.03 * s },
          { x: ex.x, y: ex.y - geo.ex * 0.35 * s, rx: geo.ix * 0.98 * s, ry: geo.iy * 0.96 * s },
        ),
      );
      els.extrude?.setAttribute("stroke-width", String(Math.min(4, 1.2 * s)));
      els.extrude?.setAttribute("opacity", fr.extrude.toFixed(3));
      show(els.extrude);
    } else hide(els.extrude);

    holeRx = geo.ix * s * 1.03 * k;
    holeRy = geo.iy * s * 1.03 * k;
  } else {
    [els.face, els.rim, els.shine, els.extrude].forEach(hide);
    holeRx = Infinity;
    holeRy = Infinity;
  }

  /* ---- landing page (a plane far behind, centred on the O) ---- */
  const sPhys = scaleAt(fr.landingZ, cam) || 1;
  const lx = vp.cx + (geo.ox - cam.x) * sPhys;
  const ly = vp.cy + (geo.oy - cam.y) * sPhys;
  // Never let the visible opening be larger than the landing page behind it.
  let need = 0;
  if (exit) {
    need = Math.max(
      (Math.abs(exit.x - lx) + geo.ix * exit.s) / (vp.w / 2),
      (Math.abs(exit.y - ly) + geo.iy * exit.s) / (vp.h / 2),
    ) * 1.04;
  } else need = 1;
  const sL = Math.min(1, Math.max(sPhys, need));

  const holeC = face ?? { x: vp.cx, y: vp.cy };
  return {
    faceScale: face?.s ?? 0,
    holeX: holeC.x,
    holeY: holeC.y + (fr.oIn < 1 ? lift : 0),
    holeRx,
    holeRy,
    landing: { s: sL, x: lx, y: ly },
  };
}
