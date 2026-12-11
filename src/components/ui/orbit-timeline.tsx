"use client";

import * as React from "react";

export type OrbitTimelineEvent = {
  /** Short time / date shown on the card, e.g. "5:00 – 6:00 PM" */
  date?: string;
  title: string;
  description?: string;
  /** Any 24x24 stroke icon, e.g. a lucide-react icon. Falls back to a dot. */
  icon?: React.ReactNode;
};

export type OrbitTimelineYear = {
  year: number | string;
  events: OrbitTimelineEvent[];
};

export type OrbitTimelineSelection = {
  year: OrbitTimelineYear;
  event: OrbitTimelineEvent;
  /** Index of the event across the whole timeline */
  index: number;
} | null;

export interface OrbitTimelineProps {
  /** Orbits ordered from the first (innermost orbit) to the latest (outermost orbit) */
  data: OrbitTimelineYear[];
  /** Colour scheme ("royal" matches the site's parchment, antique gold, and maroon theme) */
  theme?: "dark" | "light" | "royal";
  /** Show the orbit labels in the gaps of the rings */
  showYears?: boolean;
  /** Orbit speed multiplier, 0 stops rotation */
  speed?: number;
  /** "alternate" spins every other orbit the opposite way */
  direction?: "same" | "alternate";
  /** Play the growth intro on mount */
  intro?: boolean;
  /** Change this number to replay the growth intro */
  replayKey?: number;
  /** Font stack for the orbit gap labels */
  yearFont?: string;
  /** Called when an event is opened or closed */
  onSelect?: (selection: OrbitTimelineSelection) => void;
  className?: string;
  style?: React.CSSProperties;
}

const STYLE_ID = "orbit-timeline-styles-v2";

const CSS = `
@property --ot-k { syntax: '<number>'; inherits: false; initial-value: 1; }
@property --ot-rr { syntax: '<length>'; inherits: false; initial-value: 0px; }
.ot-root, .ot-root *, .ot-root *::before { box-sizing: border-box; }
.ot-root { position: relative; width: 100%; height: 100%; min-height: 320px; overflow: hidden; background: var(--ot-bg); color: rgb(var(--ot-fg));
  -webkit-tap-highlight-color: transparent; --ot-glow: .6; }
.ot-root[data-theme="dark"] { --ot-o1: #e4e4e8; --ot-o2: #3e3e45; --ot-o3: #96969e; --ot-ac: #f2f2f4; --ot-on-ac: #111114; --ot-bg: #0f1117; --ot-fg: 255,255,255; color-scheme: dark; }
.ot-root[data-theme="light"] { --ot-o1: #ffffff; --ot-o2: #a3a3aa; --ot-o3: #dadadf; --ot-ac: #26262b; --ot-on-ac: #ffffff; --ot-bg: #f7f7f5; --ot-fg: 23,23,26; color-scheme: light; }
.ot-root[data-theme="royal"] {
  --ot-o1: #ffe875;
  --ot-o2: #d58b13;
  --ot-o3: #9e1420;
  --ot-ac: #800d12;
  --ot-ac-gold: #f9b900;
  --ot-on-ac: #ffe875;
  --ot-bg: transparent;
  --ot-fg: 91, 28, 12;
  --ot-glow: .75;
  color-scheme: light;
}

.ot-orbit { position: absolute; left: 50%; top: 50%; border-radius: 50%; pointer-events: none; --ot-rw: 1.25px; --ot-g0: 0deg; --ot-g1: 0deg;
  transform: translate(-50%, -50%) scale(var(--ot-s, 1)); opacity: var(--ot-o, 1); transition: opacity .5s, transform .9s cubic-bezier(.2,.8,.2,1); }
.ot-orbit > i { position: absolute; inset: 0; border-radius: 50%; display: block; transition: opacity .45s;
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--ot-rw)), #000 calc(100% - var(--ot-rw) + .25px), #000 100%),
    conic-gradient(from 0deg, transparent var(--ot-g0), #000 var(--ot-g1), #000 calc(360deg - var(--ot-g1)), transparent calc(360deg - var(--ot-g0)));
  -webkit-mask-composite: source-in;
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--ot-rw)), #000 calc(100% - var(--ot-rw) + .25px), #000 100%),
    conic-gradient(from 0deg, transparent var(--ot-g0), #000 var(--ot-g1), #000 calc(360deg - var(--ot-g1)), transparent calc(360deg - var(--ot-g0)));
  mask-composite: intersect; }
.ot-orbit .ot-ln { background: conic-gradient(from -70deg, rgba(var(--ot-fg), .5), rgba(var(--ot-fg), .16) 25%, rgba(var(--ot-fg), .06) 50%, rgba(var(--ot-fg), .16) 75%, rgba(var(--ot-fg), .5));
  filter: drop-shadow(0 0 calc(7px * var(--ot-glow)) rgba(var(--ot-fg), .45)); }
.ot-orbit .ot-ac { --ot-rw: 1.75px; opacity: 0;
  background: conic-gradient(from -70deg, var(--ot-ac), color-mix(in srgb, var(--ot-ac) 55%, transparent) 25%, color-mix(in srgb, var(--ot-ac) 22%, transparent) 50%, color-mix(in srgb, var(--ot-ac) 55%, transparent) 75%, var(--ot-ac));
  filter: drop-shadow(0 0 calc(9px * var(--ot-glow)) var(--ot-ac)) drop-shadow(0 0 calc(2px * var(--ot-glow)) var(--ot-ac)); }
.ot-root[data-theme="light"] .ot-orbit .ot-ln { background: conic-gradient(from -70deg, rgba(var(--ot-fg), .08), rgba(var(--ot-fg), .18) 25%, rgba(var(--ot-fg), .33) 50%, rgba(var(--ot-fg), .18) 75%, rgba(var(--ot-fg), .08));
  filter: drop-shadow(0 -.5px 0 rgba(255,255,255,.95)) drop-shadow(0 1px 1.5px rgba(0,0,0,.09)); }
.ot-root[data-theme="light"] .ot-orbit .ot-ac { background: var(--ot-ac); filter: drop-shadow(0 0 3px color-mix(in srgb, var(--ot-ac) 60%, transparent)); }

.ot-root[data-theme="royal"] .ot-orbit .ot-ln {
  --ot-rw: 1.5px;
  background: conic-gradient(from -70deg, rgba(181, 117, 20, .72), rgba(128, 13, 18, .28) 28%, rgba(213, 139, 19, .58) 52%, rgba(128, 13, 18, .28) 76%, rgba(181, 117, 20, .72));
  filter: drop-shadow(0 1px 2px rgba(87, 5, 11, .16));
}
.ot-root[data-theme="royal"] .ot-orbit .ot-ac {
  --ot-rw: 2.2px;
  background: conic-gradient(from -70deg, #800d12, #d58b13 30%, #f9b900 50%, #d58b13 70%, #800d12);
  filter: drop-shadow(0 0 5px rgba(249, 185, 0, .55));
}

.ot-orbit.ot-on .ot-ac { opacity: 1; }
.ot-orbit.ot-on .ot-ln { opacity: 0; }
.ot-root.ot-focus .ot-orbit:not(.ot-on) .ot-ln { opacity: .4; }
.ot-orbit.ot-hidden { --ot-s: .2; --ot-o: 0; }

.ot-year { position: absolute; transform: translate(-50%, -50%); white-space: nowrap; cursor: pointer; background: none; border: 0; padding: 2px 6px; margin: 0;
  font: 700 11px/1 var(--ot-year-font); letter-spacing: .16em; text-transform: uppercase; font-variant-numeric: lining-nums tabular-nums;
  color: rgba(var(--ot-fg), .78); transition: color .35s, opacity .6s; z-index: 4; }
.ot-root[data-theme="royal"] .ot-year {
  color: #800d12;
  text-shadow: 0 1px 0 rgba(255, 248, 228, .85);
}
.ot-root[data-theme="royal"].ot-focus .ot-year:not(.ot-on) { color: #6b3d22; }
.ot-year:hover { color: rgba(var(--ot-fg), 1); }
.ot-year:focus-visible, .ot-node:focus-visible, .ot-card button:focus-visible { outline: 2px solid #800d12; outline-offset: 2px; }
.ot-year.ot-on { color: var(--ot-ac); text-shadow: 0 0 6px color-mix(in srgb, var(--ot-ac-gold, var(--ot-ac)) 55%, transparent); }
.ot-root.ot-focus .ot-year:not(.ot-on) { color: rgba(var(--ot-fg), .34); }
.ot-year.ot-hidden { opacity: 0; }
.ot-root.ot-no-years .ot-year { display: none; }

.ot-core { position: absolute; left: 50%; top: 50%; border-radius: 50%; z-index: 1; animation: ot-breathe 5s ease-in-out infinite; }
.ot-root[data-theme="royal"] .ot-core {
  box-shadow: 0 0 24px 4px rgba(249, 185, 0, .48), 0 0 0 2px rgba(213, 139, 19, .65);
}
.ot-core-fill { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; isolation: isolate; background: var(--ot-o2); }
.ot-blob { position: absolute; width: 70%; height: 70%; border-radius: 50%; filter: blur(calc(var(--ot-cs, 28px) * .14)); will-change: transform; }
.ot-b1 { background: var(--ot-o1); left: -5%; top: -10%; animation: ot-d1 9s ease-in-out infinite; }
.ot-b2 { background: var(--ot-o2); right: -10%; top: 10%; animation: ot-d2 11s ease-in-out infinite; }
.ot-b3 { background: var(--ot-o3); left: 15%; bottom: -15%; animation: ot-d3 8s ease-in-out infinite; }
.ot-b4 { background: #fff; width: 36%; height: 36%; left: 28%; top: 26%; opacity: .24; animation: ot-d4 7s ease-in-out infinite; }
.ot-core-gloss { position: absolute; inset: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(circle at 32% 26%, rgba(255,255,255,.55) 0, rgba(255,255,255,0) 34%); }
.ot-core-shine { position: absolute; left: 18%; top: 9%; width: 40%; height: 26%; border-radius: 50%; transform: rotate(-20deg); filter: blur(1.5px); opacity: .4;
  background: radial-gradient(ellipse at 50% 35%, rgba(255,255,255,.85) 0, rgba(255,255,255,.2) 50%, rgba(255,255,255,0) 75%); }
.ot-emit { position: absolute; left: 50%; top: 50%; width: var(--ot-rr); height: var(--ot-rr); border-radius: 50%; pointer-events: none; z-index: 1;
  transform: translate(-50%, -50%); border: 1px solid rgba(var(--ot-fg), .55); opacity: 0; animation: ot-emit 4.2s cubic-bezier(.25,.6,.35,1) infinite; }
.ot-root[data-theme="royal"] .ot-emit { border-color: rgba(213, 139, 19, .62); }
.ot-emit-2 { animation-delay: 1.4s; } .ot-emit-3 { animation-delay: 2.8s; }
@keyframes ot-emit { 0% { --ot-rr: var(--ot-from); opacity: 0; } 30% { opacity: .42; } 75% { opacity: .1; } 100% { --ot-rr: var(--ot-to); opacity: 0; } }
@keyframes ot-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
@keyframes ot-d1 { 0%,100% { transform: translate(0,0) scale(1); } 33% { transform: translate(30%, 25%) scale(1.2); } 66% { transform: translate(10%, 45%) scale(.9); } }
@keyframes ot-d2 { 0%,100% { transform: translate(0,0) scale(1); } 33% { transform: translate(-35%, 30%) scale(1.1); } 66% { transform: translate(-15%, -10%) scale(1.3); } }
@keyframes ot-d3 { 0%,100% { transform: translate(0,0) scale(1); } 33% { transform: translate(25%, -40%) scale(1.15); } 66% { transform: translate(-20%, -20%) scale(.95); } }
@keyframes ot-d4 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-25%, -30%) scale(1.3); } }

.ot-node { position: absolute; left: 0; top: 0; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 0; padding: 0;
  display: grid; place-items: center; cursor: pointer; z-index: 3; color: rgba(var(--ot-fg), .85);
  --ot-ring: conic-gradient(from -70deg, rgba(var(--ot-fg), .55), rgba(var(--ot-fg), .2) 25%, rgba(var(--ot-fg), .08) 50%, rgba(var(--ot-fg), .2) 75%, rgba(var(--ot-fg), .55));
  background: rgba(18, 20, 26, .5); -webkit-backdrop-filter: blur(6px) saturate(1.2); backdrop-filter: blur(6px) saturate(1.2);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06);
  transition: color .3s, opacity .35s, box-shadow .3s, background .3s, --ot-k .3s cubic-bezier(.2,.8,.2,1); }
.ot-node::before { content: ""; position: absolute; inset: 0; border-radius: 50%; pointer-events: none; background: var(--ot-ring); transition: opacity .3s;
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 1.4px), #000 calc(100% - 1px)); mask: radial-gradient(farthest-side, transparent calc(100% - 1.4px), #000 calc(100% - 1px)); }
.ot-root[data-theme="light"] .ot-node { color: rgba(var(--ot-fg), .8); background: rgba(255,255,255,.55);
  --ot-ring: conic-gradient(from -70deg, rgba(var(--ot-fg), .1), rgba(var(--ot-fg), .2) 25%, rgba(var(--ot-fg), .36) 50%, rgba(var(--ot-fg), .2) 75%, rgba(var(--ot-fg), .1));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 1px 2px rgba(0,0,0,.05), 0 6px 14px -8px rgba(0,0,0,.14); }
.ot-root[data-theme="royal"] .ot-node {
  color: #800d12;
  background: rgba(251, 235, 208, .92);
  --ot-ring: conic-gradient(from -70deg, #d58b13, #f9b900 35%, #b57514 68%, #d58b13);
  box-shadow: inset 0 1px 0 rgba(255, 248, 228, .95), 0 6px 16px -6px rgba(87, 5, 11, .34);
}
.ot-node svg { width: 15px; height: 15px; position: relative; stroke: var(--ot-ig); stroke-width: 1.75; fill: none; }
.ot-node .ot-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; position: relative; }
.ot-node:hover { color: #57050b; transform: scale(1.08); }
.ot-node:hover::before { filter: brightness(1.3); }
.ot-root .ot-node.ot-on { color: var(--ot-ac); --ot-ring: var(--ot-ac); }
.ot-root[data-theme="royal"] .ot-node.ot-on { color: #800d12; --ot-ring: #f9b900; }
.ot-node.ot-on svg, .ot-node.ot-sel svg { stroke: currentColor; }
.ot-root.ot-focus .ot-node:not(.ot-on) { opacity: .34; }
.ot-root[data-theme="royal"].ot-focus .ot-node:not(.ot-on) { opacity: 1; }
.ot-root .ot-node.ot-sel { --ot-k: 1.28; background: var(--ot-ac); color: var(--ot-on-ac); --ot-ring: var(--ot-ac);
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--ot-ac) 14%, transparent), 0 0 14px color-mix(in srgb, var(--ot-ac) 45%, transparent); }
.ot-root[data-theme="royal"] .ot-node.ot-sel {
  background: #800d12;
  color: #ffe875;
  --ot-ring: #f9b900;
  box-shadow: 0 0 0 5px rgba(249, 185, 0, .28), 0 10px 22px -6px rgba(87, 5, 11, .55);
}
.ot-node.ot-hidden { opacity: 0 !important; --ot-k: .4; }

.ot-card { position: absolute; left: 0; top: 0; width: 278px; padding: 15px 16px 14px; border-radius: 16px; z-index: 5; text-align: left;
  background: color-mix(in srgb, var(--ot-bg) 78%, transparent); -webkit-backdrop-filter: blur(16px) saturate(1.3); backdrop-filter: blur(16px) saturate(1.3);
  border: 1px solid rgba(var(--ot-fg), .12); box-shadow: 0 24px 60px -24px rgba(0,0,0,.6);
  opacity: 0; transform: translateY(6px) scale(.98); pointer-events: none; transition: opacity .25s, transform .3s cubic-bezier(.2,.8,.2,1); }
.ot-root[data-theme="royal"] .ot-card {
  background: rgba(251, 236, 209, .96);
  border: 2px solid rgba(213, 139, 19, .78);
  box-shadow: 0 24px 48px -16px rgba(87, 5, 11, .46), inset 0 0 20px rgba(249, 185, 0, .12);
}
.ot-card.ot-open { opacity: 1; transform: none; pointer-events: auto; }
.ot-card-meta { display: flex; justify-content: space-between; align-items: center; gap: 10px; font: 700 10.5px/1.2 var(--ot-year-font); letter-spacing: .14em; text-transform: uppercase; color: var(--ot-ac); }
.ot-root[data-theme="royal"] .ot-card-meta { color: #913e20; }
.ot-card-meta span:last-child { color: rgba(var(--ot-fg), .52); }
.ot-root[data-theme="royal"] .ot-card-meta span:last-child { color: #6b3d22; }
.ot-card-title { margin: 9px 0 6px; font-family: var(--ot-head-font); font-size: 18px; line-height: 1.2; font-weight: 500; color: #800d12; }
.ot-root:not([data-theme="royal"]) .ot-card-title { font-family: inherit; font-weight: 650; color: rgb(var(--ot-fg)); }
.ot-card-text { margin: 0; font-size: 12.5px; line-height: 1.5; color: rgba(var(--ot-fg), .78); }
.ot-card-nav { display: flex; gap: 8px; margin-top: 12px; }
.ot-card-nav button { appearance: none; flex: 1; border: 1px solid rgba(var(--ot-fg), .18); background: transparent; color: rgba(var(--ot-fg), .82);
  font: 700 11px/1 var(--ot-year-font); letter-spacing: .12em; text-transform: uppercase; padding: 7px 9px; border-radius: 999px; cursor: pointer; transition: all .2s; }
.ot-root[data-theme="royal"] .ot-card-nav button {
  border-color: rgba(213, 139, 19, .62);
  background: rgba(248, 229, 191, .7);
  color: #800d12;
}
.ot-root[data-theme="royal"] .ot-card-nav button:hover {
  border-color: #800d12;
  background: #800d12;
  color: #ffe875;
}
.ot-card-nav button:hover { border-color: rgba(var(--ot-fg), .4); color: rgb(var(--ot-fg)); }
@media (max-width: 639px) {
  .ot-node { width: 30px; height: 30px; margin: -15px 0 0 -15px; }
  .ot-node svg { width: 13px; height: 13px; }
  .ot-year { font-size: 9.5px; letter-spacing: .12em; }
  .ot-card { padding: 12px 13px 11px; }
  .ot-card-title { font-size: 16px; margin: 6px 0 4px; }
}
@media (prefers-reduced-motion: reduce) { .ot-core, .ot-core *, .ot-emit { animation: none !important; } .ot-emit { display: none; } }
`;

function useStyles() {
  React.useInsertionEffect?.(() => {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

type Flat = { yi: number; ei: number; a0: number };

export function OrbitTimeline({
  data,
  theme = "royal",
  showYears = true,
  speed = 1,
  direction = "same",
  intro = true,
  replayKey = 0,
  yearFont = 'var(--font-cinzel), "Cinzel", Georgia, serif',
  onSelect,
  className,
  style,
}: OrbitTimelineProps) {
  useStyles();
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `ot-ig-${uid}`;

  const flat = React.useMemo<Flat[]>(() => {
    const out: Flat[] = [];
    data.forEach((y, yi) => {
      const n = Math.max(1, y.events.length);
      y.events.forEach((_, ei) => out.push({ yi, ei, a0: yi * 1.3 + 0.8 + ei * ((Math.PI * 2) / n) }));
    });
    return out;
  }, [data]);

  const [sel, setSel] = React.useState(-1);
  const [hover, setHover] = React.useState(-1);
  const [shown, setShown] = React.useState(intro ? 0 : data.length);
  const [nodesShown, setNodesShown] = React.useState(intro ? 0 : data.length);

  const root = React.useRef<HTMLDivElement>(null);
  const card = React.useRef<HTMLDivElement>(null);
  const core = React.useRef<HTMLDivElement>(null);
  const orbitEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const yearEls = React.useRef<(HTMLButtonElement | null)[]>([]);
  const nodeEls = React.useRef<(HTMLButtonElement | null)[]>([]);
  const emitEls = React.useRef<(HTMLElement | null)[]>([]);

  const live = React.useRef({ speed, direction, sel, hover, showYears });
  React.useEffect(() => {
    live.current = { speed, direction, sel, hover, showYears };
  });
  const geo = React.useRef({ w: 0, h: 0, cx: 0, cy: -1, cyBase: 0, cyUp: 0, narrow: false, r: [] as number[] });

  const placeY = React.useCallback(() => {
    const g = geo.current;
    orbitEls.current.forEach((el) => {
      if (el) el.style.top = g.cy + "px";
    });
    yearEls.current.forEach((el, i) => {
      if (el) el.style.top = g.cy - (g.r[i] ?? 0) + "px";
    });
    if (core.current) core.current.style.top = g.cy + "px";
    emitEls.current.forEach((el) => {
      if (el) el.style.top = g.cy + "px";
    });
  }, []);

  const placeGaps = React.useCallback(() => {
    const g = geo.current;
    const k = 180 / Math.PI;
    const off = !live.current.showYears;
    orbitEls.current.forEach((el, i) => {
      if (!el) return;
      const r = g.r[i] || 1;
      const hw = (yearEls.current[i]?.offsetWidth ?? 0) / 2;
      el.style.setProperty("--ot-g0", off ? "0deg" : ((hw + 2) / r) * k + "deg");
      el.style.setProperty("--ot-g1", off ? "0deg" : ((hw + 18) / r) * k + "deg");
    });
  }, []);

  const layout = React.useCallback(() => {
    const el = root.current;
    if (!el) return;
    const g = geo.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const m = Math.min(w, h);
    const n = data.length;
    g.w = w;
    g.h = h;
    g.cx = w / 2;
    g.cyBase = h / 2;
    g.cyUp = Math.max(m * 0.34, Math.min(h * 0.36, w * 0.42 + 12));
    g.narrow = w < 640;
    if (g.cy < 0) g.cy = g.cyBase;
    const r0 = Math.max(54, m * 0.13);
    const r1 = m * (g.narrow ? 0.43 : 0.45);
    g.r = data.map((_, i) => (n > 1 ? r0 + ((r1 - r0) * i) / (n - 1) : r1));
    orbitEls.current.forEach((o, i) => {
      if (o) {
        o.style.width = o.style.height = g.r[i] * 2 + "px";
      }
    });
    yearEls.current.forEach((y) => {
      if (y) y.style.left = g.cx + "px";
    });
    const cd = Math.round(Math.min(30, (g.r[0] ?? 60) * 0.44));
    if (core.current) {
      core.current.style.width = core.current.style.height = cd + "px";
      core.current.style.margin = `${-cd / 2}px 0 0 ${-cd / 2}px`;
      core.current.style.setProperty("--ot-cs", cd + "px");
    }
    emitEls.current.forEach((e) => {
      if (!e) return;
      e.style.setProperty("--ot-from", cd + 2 + "px");
      e.style.setProperty("--ot-to", (g.r[0] ?? 60) * 2 - 12 + "px");
    });
    placeGaps();
    placeY();
  }, [data, placeGaps, placeY]);

  React.useLayoutEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    if (root.current) ro.observe(root.current);
    document.fonts?.ready.then(placeGaps).catch(() => {});
    return () => ro.disconnect();
  }, [layout, placeGaps]);

  React.useEffect(() => {
    placeGaps();
  }, [showYears, placeGaps]);

  // Growth intro: orbits appear from the centre outward, their events right after.
  React.useEffect(() => {
    if (!intro && replayKey === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        setSel(-1);
        setShown(0);
        setNodesShown(0);
      }, 0),
    );
    data.forEach((_, i) => {
      const at = reduce ? 0 : 180 + i * 210;
      timers.push(window.setTimeout(() => setShown((s) => Math.max(s, i + 1)), at));
      timers.push(window.setTimeout(() => setNodesShown((s) => Math.max(s, i + 1)), at + (reduce ? 0 : 340)));
    });
    return () => timers.forEach(clearTimeout);
  }, [intro, replayKey, data]);

  // Orbit animation and card placement.
  React.useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let t = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const L = live.current;
      const g = geo.current;
      if (L.sel < 0 && L.hover < 0 && !reduce) t += dt * L.speed;

      const ty = g.narrow && L.sel >= 0 ? g.cyUp : g.cyBase;
      if (Math.abs(ty - g.cy) > 0.3) {
        g.cy += (ty - g.cy) * Math.min(1, dt * 8);
        placeY();
      }
      let sx = 0;
      let sy = 0;
      flat.forEach((f, i) => {
        const el = nodeEls.current[i];
        if (!el) return;
        const r = g.r[f.yi] ?? 0;
        const dir = L.direction === "alternate" && f.yi % 2 ? -1 : 1;
        const a = f.a0 + dir * t * ((0.16 * (g.r[0] ?? r)) / (r || 1));
        const x = g.cx + r * Math.cos(a);
        const y = g.cy + r * Math.sin(a);
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(var(--ot-k))`;
        // Gently dim node opacity as it passes through the top 12 o'clock label gap so phase titles remain crisp
        if (L.showYears && i !== L.sel && f.yi < nodesShown) {
          const dTop = Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2)));
          el.style.opacity = dTop < 0.28 ? "0.26" : "";
        } else if (f.yi < nodesShown) {
          el.style.opacity = "";
        }
        if (i === L.sel) {
          sx = x;
          sy = y;
        }
      });
      const c = card.current;
      if (c && L.sel >= 0) {
        let x: number;
        let y: number;
        if (g.narrow) {
          c.style.width = g.w - 24 + "px";
          x = 12;
          y = g.h - c.offsetHeight - 10;
        } else {
          c.style.width = "";
          const cw = c.offsetWidth;
          const ch = c.offsetHeight;
          x = sx >= g.cx ? sx + 34 : sx - 34 - cw;
          if (x + cw > g.w - 12) x = sx - 34 - cw;
          if (x < 12) x = Math.min(g.w - cw - 12, sx + 34);
          y = Math.max(12, Math.min(g.h - ch - 12, sy - ch / 2));
        }
        c.style.transform = "";
        c.style.left = x + "px";
        c.style.top = y + "px";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [flat, nodesShown, placeY]);

  const select = React.useCallback(
    (i: number) => {
      setSel(i);
      if (!onSelect) return;
      if (i < 0) onSelect(null);
      else {
        const f = flat[i];
        onSelect({ year: data[f.yi], event: data[f.yi].events[f.ei], index: i });
      }
    },
    [flat, data, onSelect],
  );

  const step = (d: number) => select((sel + d + flat.length) % flat.length);
  const activeYear = sel >= 0 ? flat[sel]?.yi ?? -1 : hover;
  const current = sel >= 0 ? flat[sel] : null;
  const curYear = current ? data[current.yi] : null;
  const curEvent = current && curYear ? curYear.events[current.ei] : null;
  const pad = (n: number) => String(n).padStart(2, "0");

  const iconStrokeStart = theme === "dark" ? "rgba(255,255,255,.95)" : theme === "royal" ? "#800d12" : "rgba(23,23,26,.5)";
  const iconStrokeEnd = theme === "dark" ? "rgba(255,255,255,.4)" : theme === "royal" ? "#913e20" : "rgba(23,23,26,.95)";

  const rootStyle = {
    ...style,
    ["--ot-ig" as string]: `url(#${gradId})`,
    ["--ot-year-font" as string]: yearFont,
    ["--ot-head-font" as string]: 'var(--font-rozha), "Rozha One", Georgia, serif',
  } as React.CSSProperties;

  return (
    <div
      ref={root}
      data-theme={theme}
      role="region"
      aria-label="Event Timeline"
      className={["ot-root", activeYear >= 0 ? "ot-focus" : "", showYears ? "" : "ot-no-years", className]
        .filter(Boolean)
        .join(" ")}
      style={rootStyle}
      onClick={() => select(-1)}
      onKeyDown={(e) => {
        if (sel < 0) return;
        if (e.key === "ArrowRight") step(1);
        else if (e.key === "ArrowLeft") step(-1);
        else if (e.key === "Escape") select(-1);
      }}
    >
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
            <stop offset="0" stopColor={iconStrokeStart} />
            <stop offset="1" stopColor={iconStrokeEnd} />
          </linearGradient>
        </defs>
      </svg>

      {data.map((_, i) => (
        <div
          key={`o${i}`}
          ref={(el) => {
            orbitEls.current[i] = el;
          }}
          className={["ot-orbit", i === activeYear ? "ot-on" : "", i >= shown ? "ot-hidden" : ""].join(" ")}
        >
          <i className="ot-ln" />
          <i className="ot-ac" />
        </div>
      ))}

      {data.map((y, i) => (
        <button
          key={`y${i}`}
          type="button"
          ref={(el) => {
            yearEls.current[i] = el;
          }}
          className={["ot-year", i === activeYear ? "ot-on" : "", i >= shown ? "ot-hidden" : ""].join(" ")}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(-1)}
          onClick={(e) => {
            e.stopPropagation();
            const first = flat.findIndex((f) => f.yi === i);
            if (first >= 0) select(first);
          }}
        >
          {y.year}
        </button>
      ))}

      <i
        className="ot-emit"
        ref={(el) => {
          emitEls.current[0] = el;
        }}
      />
      <i
        className="ot-emit ot-emit-2"
        ref={(el) => {
          emitEls.current[1] = el;
        }}
      />
      <i
        className="ot-emit ot-emit-3"
        ref={(el) => {
          emitEls.current[2] = el;
        }}
      />
      <div className="ot-core" ref={core} aria-hidden="true">
        <div className="ot-core-fill">
          <div className="ot-blob ot-b1" />
          <div className="ot-blob ot-b2" />
          <div className="ot-blob ot-b3" />
          <div className="ot-blob ot-b4" />
        </div>
        <div className="ot-core-gloss" />
        <div className="ot-core-shine" />
      </div>

      {flat.map((f, i) => {
        const y = data[f.yi];
        const ev = y.events[f.ei];
        return (
          <button
            key={`n${i}`}
            type="button"
            ref={(el) => {
              nodeEls.current[i] = el;
            }}
            aria-label={`${ev.title}, ${ev.date ? ev.date + " · " : ""}${y.year}`}
            aria-pressed={i === sel}
            className={[
              "ot-node",
              f.yi === activeYear ? "ot-on" : "",
              i === sel ? "ot-sel" : "",
              f.yi >= nodesShown ? "ot-hidden" : "",
            ].join(" ")}
            onMouseEnter={() => setHover(f.yi)}
            onMouseLeave={() => setHover(-1)}
            onClick={(e) => {
              e.stopPropagation();
              select(sel === i ? -1 : i);
            }}
          >
            {ev.icon ?? <span className="ot-dot" />}
          </button>
        );
      })}

      <div
        ref={card}
        role="dialog"
        aria-live="polite"
        aria-hidden={!curEvent}
        className={["ot-card", curEvent ? "ot-open" : ""].join(" ")}
        onClick={(e) => e.stopPropagation()}
      >
        {curEvent && curYear && (
          <>
            <div className="ot-card-meta">
              <span>{curEvent.date ? `${curYear.year} · ${curEvent.date}` : curYear.year}</span>
              <span>
                {pad(sel + 1)} / {pad(flat.length)}
              </span>
            </div>
            <h4 className="ot-card-title">{curEvent.title}</h4>
            {curEvent.description && <p className="ot-card-text">{curEvent.description}</p>}
            <div className="ot-card-nav">
              <button type="button" onClick={() => step(-1)}>
                ← Prev
              </button>
              <button type="button" onClick={() => step(1)}>
                Next →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default OrbitTimeline;
