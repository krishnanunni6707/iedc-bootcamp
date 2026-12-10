"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "./ScrollController";
import { cn } from "@/lib/utils";

type MaskMode = "none" | "bottom" | "left" | "center";

const CLIP_FROM: Record<MaskMode, string> = {
  none: "inset(0% 0% 0% 0%)",
  bottom: "inset(100% 0% 0% 0%)",
  left: "inset(0% 100% 0% 0%)",
  center: "inset(35% 35% 35% 35% round 28%)",
};

/**
 * Reusable cinematic fade, blur, scale, and clip-mask transition wrapper.
 * Synchronizes cleanly on both forward and backward scroll.
 */
export function SceneTransition({
  children,
  className,
  mask = "none",
  yFrom = 36,
  scaleFrom = 0.96,
  blurFrom = 6,
  duration = 0.9,
  scrub = false,
  start = "top 86%",
  end = "top 45%",
}: {
  children: ReactNode;
  className?: string;
  mask?: MaskMode;
  yFrom?: number;
  scaleFrom?: number;
  blurFrom?: number;
  duration?: number;
  scrub?: boolean | number;
  start?: string;
  end?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useSectionScroll(ref, ({ root }) => {
    const fromVars: gsap.TweenVars = {
      opacity: 0,
      y: yFrom,
      scale: scaleFrom,
      filter: blurFrom > 0 ? `blur(${blurFrom}px)` : "none",
      ...(mask !== "none" ? { clipPath: CLIP_FROM[mask] } : {}),
    };
    const toVars: gsap.TweenVars = {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      ...(mask !== "none" ? { clipPath: "inset(0% 0% 0% 0% round 0%)" } : {}),
      duration,
      ease: scrub ? "none" : "power3.out",
      scrollTrigger: {
        trigger: root,
        start,
        ...(scrub ? { end, scrub } : { toggleActions: "play none none reverse" }),
      },
    };
    gsap.fromTo(root, fromVars, toVars);
  });

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
