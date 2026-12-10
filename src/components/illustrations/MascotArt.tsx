"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ArtImage } from "@/components/ui/ArtImage";
import { artwork } from "@/data/artwork";
import { mascotEyes, type MascotPose } from "@/data/mascotEyes";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* One shared pointer tracker for every mascot on the page.            */
/* Each mascot gets --lx / --ly (-1…1): where its eyes should look.   */
/* ------------------------------------------------------------------ */

type Tracked = { el: HTMLElement; ex: number; ey: number; flip: boolean };
const tracked = new Set<Tracked>();
let pointer: { x: number; y: number } | null = null;
let lastMove = 0;
let frame = 0;
let wanderTimer: ReturnType<typeof setInterval> | undefined;

function apply(t: Tracked, lx: number, ly: number) {
  t.el.style.setProperty("--lx", (t.flip ? -lx : lx).toFixed(3));
  t.el.style.setProperty("--ly", ly.toFixed(3));
}

function update() {
  frame = 0;
  if (!pointer) return;
  for (const t of tracked) {
    const r = t.el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    // eye midpoint in viewport space
    const fx = t.flip ? 1 - t.ex : t.ex;
    const dx = pointer.x - (r.left + r.width * fx);
    const dy = pointer.y - (r.top + r.height * t.ey);
    const d = Math.hypot(dx, dy) || 1;
    // saturating: full deflection once the cursor is ~1.5 face widths away
    const k = Math.min(1, d / Math.max(60, r.width * 0.6)) / d;
    apply(t, dx * k, dy * k);
  }
}

function onPointer(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  pointer = { x: e.clientX, y: e.clientY };
  lastMove = performance.now();
  if (!frame) frame = requestAnimationFrame(update);
}
function onScroll() {
  if (pointer && !frame) frame = requestAnimationFrame(update);
}
/* no mouse (touch screens) or an idle mouse: the eyes glance around on their own */
function wander() {
  if (performance.now() - lastMove < 4000) return;
  for (const t of tracked) {
    if (Math.random() < 0.45) continue;
    const a = Math.random() * Math.PI * 2;
    const m = Math.random() < 0.3 ? 0 : 0.6 + Math.random() * 0.4;
    apply(t, Math.cos(a) * m, Math.sin(a) * m * 0.7);
  }
}

function register(t: Tracked) {
  tracked.add(t);
  if (tracked.size === 1) {
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    wanderTimer = setInterval(wander, 2600);
  }
  if (pointer) onScroll();
  return () => {
    tracked.delete(t);
    if (tracked.size === 0) {
      removeEventListener("pointermove", onPointer);
      removeEventListener("scroll", onScroll);
      clearInterval(wanderTimer);
    }
  };
}

/* ------------------------------------------------------------------ */

/**
 * Mascot artwork with live eyes: the rig image has its pupils removed and
 * pupils are drawn on top, sliding inside the eye whites toward the cursor.
 */
export function MascotArt({
  pose,
  className,
  imgClassName,
  sizes,
  priority,
  flip = false,
}: {
  pose: MascotPose;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  flip?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const eyes = mascotEyes[pose];
  const { width: W, height: H } = artwork[pose];
  const ex = eyes.reduce((s, e) => s + e.x, 0) / eyes.length / 100;
  const ey = eyes.reduce((s, e) => s + e.y, 0) / eyes.length / 100;

  useEffect(() => {
    if (!ref.current) return;
    return register({ el: ref.current, ex, ey, flip });
  }, [ex, ey, flip]);

  return (
    <div ref={ref} aria-hidden="true" className={cn("relative", flip && "-scale-x-100", className)}>
      <ArtImage name={pose} sizes={sizes} priority={priority} className="w-full" imgClassName={imgClassName} />
      {eyes.map((e, i) => {
        const hPct = (W / H) * 100; // converts "% of width" to "% of height"
        const eyeStyle: CSSProperties = {
          left: `${e.x - e.rx}%`,
          top: `${e.y - (e.ry * hPct) / 100}%`,
          width: `${e.rx * 2}%`,
          height: `${(e.ry * 2 * hPct) / 100}%`,
          background: e.sclera,
        };
        const d = e.pr * 2; // pupil diameter, % of image width
        const pupilStyle: CSSProperties = {
          width: `${(d / (e.rx * 2)) * 100}%`,
          background: `radial-gradient(circle at 40% 35%, #3a2a22 0%, ${e.pupil} 55%)`,
          translate: `calc(-50% + var(--lx, 0) * ${((e.sx / d) * 100).toFixed(2)}%) calc(-50% + var(--ly, 0) * ${((e.sy / d) * 100).toFixed(2)}%)`,
        };
        const hl = e.hr / 0.86; // highlight radius relative to the (smaller) live pupil
        return (
          <span key={i} className="absolute overflow-hidden rounded-[50%]" style={eyeStyle}>
            <span className="mascot-pupil absolute left-1/2 top-1/2 aspect-square rounded-full" style={pupilStyle}>
              <span
                className="absolute rounded-full bg-white"
                style={{
                  width: `${hl * 100}%`,
                  height: `${hl * 100}%`,
                  left: `${50 + (e.hx / 0.86) * 50 - hl * 50}%`,
                  top: `${50 + (e.hy / 0.86) * 50 - hl * 50}%`,
                }}
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}
