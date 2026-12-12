"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useIntroDone } from "@/hooks/useIntro";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { subscribeSceneFrame, getSceneFrame, type SceneFrame } from "@/lib/sceneState";
import { Sparkle } from "@/components/illustrations/Ornaments";
import { WindGusts } from "@/components/animation/WindGusts";

/**
 * Fixed parchment-damask website background (`parchment-damask.webp`) behind `#site`.
 * Stays completely consistent across all sections after Hero, with only a subtle
 * parchment glow, gentle sparkles, and damped pointer parallax. All palaces,
 * deserts, clouds, mascots, and instruments live inside their own scene components.
 */
export function ScenicBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const mouseRigRef = useRef<HTMLDivElement>(null);
  const done = useIntroDone();

  useGSAP(
    () => {
      if (!done || !root.current || prefersReducedMotion()) return;

      const rootEl = root.current;
      const applyOpacity = (f: SceneFrame) => {
        rootEl.style.opacity = f.backdropOpacity.toFixed(3);
      };
      const unsub = subscribeSceneFrame(applyOpacity);
      applyOpacity(getSceneFrame());

      // Subtle damped mouse parallax on fine-pointer desktops
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      let onMove: ((e: PointerEvent) => void) | null = null;
      if (!coarse && mouseRigRef.current) {
        const mx = gsap.quickTo(mouseRigRef.current, "x", { duration: 0.9, ease: "power2.out" });
        const my = gsap.quickTo(mouseRigRef.current, "y", { duration: 0.9, ease: "power2.out" });

        onMove = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          mx(-nx * 10);
          my(-ny * 6);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
      }

      return () => {
        unsub();
        if (onMove) window.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root, dependencies: [done] },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="bg-parchment pointer-events-none sticky top-0 z-0 -mb-[100dvh] h-[100dvh] w-full overflow-hidden opacity-0 motion-reduce:hidden"
    >
      {/* Subtle warm parchment radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_45%,rgba(255,248,225,0.45)_0%,rgba(248,229,191,0.1)_65%,rgba(185,86,49,0.08)_100%)]" />

      {/* Gentle ambient sparkles & intermittent desert breeze gusts */}
      <div ref={mouseRigRef} className="absolute -inset-6 will-change-transform">
        <WindGusts />
        {[
          { l: "14%", t: "22%", s: 16, d: "0s" },
          { l: "86%", t: "20%", s: 20, d: "0.7s" },
          { l: "20%", t: "72%", s: 14, d: "1.3s" },
          { l: "80%", t: "68%", s: 18, d: "0.4s" },
        ].map((sp) => (
          <Sparkle
            key={sp.l}
            className="animate-twinkle absolute opacity-55"
            style={{ left: sp.l, top: sp.t, width: sp.s, height: sp.s, animationDelay: sp.d }}
          />
        ))}
      </div>
    </div>
  );
}
