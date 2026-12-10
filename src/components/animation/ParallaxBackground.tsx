"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "./ScrollController";
import { cn } from "@/lib/utils";

/**
 * Reusable scroll-linked parallax layer for background or foreground props.
 * Moves smoothly in sync with scroll both forward and backward.
 */
export function ParallaxBackground({
  children,
  className,
  yFrom = 0,
  yTo = -60,
  xFrom = 0,
  xTo = 0,
  scaleFrom = 1,
  scaleTo = 1,
  rotateFrom = 0,
  rotateTo = 0,
  scrub = 0.8,
  desktopOnly = false,
}: {
  children: ReactNode;
  className?: string;
  yFrom?: number;
  yTo?: number;
  xFrom?: number;
  xTo?: number;
  scaleFrom?: number;
  scaleTo?: number;
  rotateFrom?: number;
  rotateTo?: number;
  scrub?: number | boolean;
  desktopOnly?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useSectionScroll(ref, ({ isDesktop, root }) => {
    if (desktopOnly && !isDesktop) return;
    const trigger = root.closest("section") ?? root;
    gsap.fromTo(
      root,
      { y: yFrom, x: xFrom, scale: scaleFrom, rotate: rotateFrom },
      {
        y: yTo,
        x: xTo,
        scale: scaleTo,
        rotate: rotateTo,
        ease: "none",
        scrollTrigger: {
          trigger,
          start: "top bottom",
          end: "bottom top",
          scrub,
        },
      },
    );
  });

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
