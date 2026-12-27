"use client";

import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";
import { ScrollTrigger } from "@/lib/gsap";
import { useIntroDone } from "@/hooks/useIntro";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { royalFlourishLottie } from "@/data/lottie/royalFlourish";
import { cn } from "@/lib/utils";

/**
 * Scroll-scrubbed 2D SVG Lottie accent (`lottie-web`, zero WebGL).
 * Scrubs animation frames cleanly forward & backward with ScrollTrigger,
 * or accepts an external `.json` path via `src`.
 */
export function LottieAccent({
  src,
  animationData = royalFlourishLottie,
  className,
  start = "top 90%",
  end = "bottom 15%",
}: {
  src?: string;
  animationData?: object;
  className?: string;
  start?: string;
  end?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const done = useIntroDone();

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let anim: AnimationItem | null = null;
    let st: ScrollTrigger | null = null;
    let cancelled = false;

    // SVG-only build: no expressions or effects, about half the size
    import("lottie-web/build/player/lottie_light").then((mod) => {
      if (cancelled || !hostRef.current) return;
      const lottie = mod.default;
      anim = lottie.loadAnimation({
        container: hostRef.current,
        renderer: "svg",
        loop: false,
        autoplay: false,
        ...(src ? { path: src } : { animationData }),
      });

      if (prefersReducedMotion()) {
        anim.addEventListener("DOMLoaded", () => {
          anim?.goToAndStop(Math.max(0, (anim?.totalFrames ?? 60) - 1), true);
        });
        return;
      }

      if (!done) return;

      if (hostRef.current.closest("[data-scene-layer]")) {
        anim.loop = true;
        anim.play();
        return;
      }

      st = ScrollTrigger.create({
        trigger: hostRef.current,
        start,
        end,
        scrub: 0.6,
        onUpdate: (self) => {
          if (!anim || !anim.totalFrames) return;
          const frame = Math.min(anim.totalFrames - 1, Math.max(0, self.progress * (anim.totalFrames - 1)));
          anim.goToAndStop(frame, true);
        },
      });
    });

    return () => {
      cancelled = true;
      st?.kill();
      anim?.destroy();
    };
  }, [src, animationData, done, start, end]);

  return <div ref={hostRef} aria-hidden="true" className={cn("pointer-events-none select-none", className)} />;
}
