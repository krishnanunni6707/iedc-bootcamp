"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useSectionScroll } from "./ScrollController";
import { cn } from "@/lib/utils";

/**
 * Reusable GSAP ScrollTrigger storytelling stage.
 * Supports optional desktop-only pinning (`pinDesktop`) and scrubbed timelines
 * synchronized both forward and backward with scroll progress.
 */
export function ScrollScene({
  children,
  className,
  pinDesktop = false,
  pinDistance = "+=85%",
  scrub = 0.85,
  start = "top top",
  onTimeline,
}: {
  children: ReactNode;
  className?: string;
  pinDesktop?: boolean;
  pinDistance?: string;
  scrub?: number | boolean;
  start?: string;
  onTimeline?: (tl: gsap.core.Timeline, ctx: { isDesktop: boolean; root: HTMLElement }) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useSectionScroll(ref, ({ isDesktop, root }) => {
    const shouldPin = pinDesktop && isDesktop;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        start: shouldPin ? start : "top 86%",
        end: shouldPin ? pinDistance : "bottom 20%",
        scrub,
        pin: shouldPin,
        anticipatePin: shouldPin ? 1 : 0,
      },
    });
    onTimeline?.(tl, { isDesktop, root });
    if (shouldPin) requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  return (
    <div ref={ref} className={cn("relative", className)}>
      {children}
    </div>
  );
}
