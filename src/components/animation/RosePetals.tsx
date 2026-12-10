"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

type PetalSpec = {
  id: number;
  leftPct: number;
  size: number;
  variant: 0 | 1 | 2;
  toneIdx: 0 | 1 | 2 | 3;
  fallDur: number;
  swayAmp: number;
  swayDur: number;
  delay: number;
  rotStart: number;
  rotDelta: number;
  flipX: number;
  opacity: number;
};

const PALETTES = [
  { tip: "#800D12", mid: "#B91C2C", base: "#EAA29E" },
  { tip: "#9E1420", mid: "#CF3244", base: "#F2B6AF" },
  { tip: "#6B090E", mid: "#A11420", base: "#DF8480" },
  { tip: "#B22234", mid: "#DE5263", base: "#F7CEC6" },
] as const;

const PETAL_PATHS = [
  // Broad cupped rose petal with slight cleft
  "M14 2 C 23 1, 27 9, 25 18 C 23 26, 17 30, 14 31 C 11 30, 5 26, 3 18 C 1 9, 5 1, 14 2 Z",
  // Curled oblique side petal
  "M12 2 C 20 3, 27 10, 24 20 C 21 28, 13 31, 9 29 C 5 26, 2 18, 4 10 C 6 4, 8 2, 12 2 Z",
  // Soft notched heart petal
  "M14 5 C 18 1, 26 4, 26 14 C 26 23, 18 29, 14 31 C 10 29, 2 23, 2 14 C 2 4, 10 1, 14 5 Z",
] as const;

const PETALS: PetalSpec[] = Array.from({ length: 22 }, (_, i) => {
  const s1 = ((i * 37 + 13) % 100) / 100;
  const s2 = ((i * 53 + 29) % 100) / 100;
  const s3 = ((i * 71 + 7) % 100) / 100;
  // Distribute horizontally with slight center clearance
  const rawLeft = ((i * 4.5 + s1 * 5.2) % 94) + 3;
  return {
    id: i,
    leftPct: Number(rawLeft.toFixed(1)),
    size: Math.round(14 + s2 * 10),
    variant: (i % 3) as 0 | 1 | 2,
    toneIdx: (i % 4) as 0 | 1 | 2 | 3,
    fallDur: Number((5.4 + s3 * 3.4).toFixed(2)),
    swayAmp: Math.round(22 + s1 * 34) * (i % 2 === 0 ? 1 : -1),
    swayDur: Number((1.7 + s2 * 1.1).toFixed(2)),
    delay: Number(((i % 11) * 0.42 + s1 * 0.25).toFixed(2)),
    rotStart: Math.round(s2 * 360),
    rotDelta: (i % 2 === 0 ? 1 : -1) * Math.round(140 + s3 * 160),
    flipX: Math.round(25 + s1 * 50) * (i % 2 === 0 ? 1 : -1),
    opacity: Number((0.72 + s2 * 0.22).toFixed(2)),
  };
});

/**
 * Celebratory rose-petal shower falling gently from the top of the viewport.
 * Runs only while `active` is true (once Voices of the Court components arrive).
 */
export function RosePetals({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");

  useGSAP(
    () => {
      const container = root.current;
      if (!container || prefersReducedMotion()) return;

      gsap.killTweensOf(container);
      const nodes = Array.from(container.querySelectorAll<HTMLElement>(".rose-petal"));
      nodes.forEach((n) => gsap.killTweensOf(n));

      if (!active) {
        gsap.to(container, { autoAlpha: 0, duration: 0.35, ease: "power1.out" });
        return;
      }

      gsap.fromTo(container, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power1.out" });

      const dropH = (window.innerHeight || 900) + 96;
      nodes.forEach((node, idx) => {
        const spec = PETALS[idx];
        if (!spec) return;

        gsap.set(node, {
          x: 0,
          y: -52,
          rotation: spec.rotStart,
          rotateX: 0,
          rotateY: 0,
          opacity: 0,
        });

        // Continuous vertical fall from top off-screen edge -> bottom exit
        const fallTl = gsap.timeline({ repeat: -1, delay: spec.delay });
        fallTl
          .fromTo(
            node,
            { y: -52, rotation: spec.rotStart, rotateX: 0, rotateY: 0 },
            {
              y: dropH,
              rotation: spec.rotStart + spec.rotDelta,
              rotateX: spec.flipX,
              rotateY: spec.flipX * 0.7,
              duration: spec.fallDur,
              ease: "none",
            },
            0,
          )
          .fromTo(node, { opacity: 0 }, { opacity: spec.opacity, duration: 0.55, ease: "power1.out" }, 0)
          .to(node, { opacity: 0, duration: 0.75, ease: "power1.in" }, spec.fallDur - 0.8);

        // Soft fluttering air-resistance horizontal sway
        gsap.to(node, {
          x: spec.swayAmp,
          duration: spec.swayDur,
          delay: spec.delay,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: root, dependencies: [active] },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-0 motion-reduce:hidden"
      style={{ perspective: "600px" }}
    >
      {PETALS.map((p) => {
        const pal = PALETTES[p.toneIdx];
        const gradId = `petal-${uid}-${p.id}`;
        return (
          <span
            key={p.id}
            className="rose-petal absolute top-0 will-change-transform drop-shadow-[0_4px_6px_rgba(87,5,11,0.18)]"
            style={{ left: `${p.leftPct}%`, width: `${p.size}px`, opacity: 0 }}
          >
            <svg viewBox="0 0 28 33" fill="none" className="h-auto w-full">
              <defs>
                <linearGradient id={gradId} x1="25%" y1="0%" x2="75%" y2="100%">
                  <stop offset="0%" stopColor={pal.tip} />
                  <stop offset="62%" stopColor={pal.mid} />
                  <stop offset="100%" stopColor={pal.base} />
                </linearGradient>
              </defs>
              <path d={PETAL_PATHS[p.variant]} fill={`url(#${gradId})`} />
              <path
                d="M14 8 C 14.5 15, 14.2 22, 14 28"
                stroke="#FFF0EA"
                strokeOpacity="0.28"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
