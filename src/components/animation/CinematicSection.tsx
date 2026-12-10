"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "./ScrollController";
import { cn } from "@/lib/utils";

/**
 * Reusable section stage applying a subtle cinematic fade + blur-to-sharp entrance
 * synchronized both forward and backward with scroll.
 */
export function CinematicSection({
  children,
  className,
  yFrom = 24,
  blurFrom = 5,
}: {
  children: ReactNode;
  className?: string;
  yFrom?: number;
  blurFrom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useSectionScroll(ref, ({ root }) => {
    const trigger = root.closest("section") ?? root;
    gsap.fromTo(
      root,
      { opacity: 0.15, y: yFrom, filter: `blur(${blurFrom}px)` },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger,
          start: "top 90%",
          toggleActions: "play none none reverse",
        },
      },
    );
  });

  return (
    <div ref={ref} className={cn("relative", className)}>
      {children}
    </div>
  );
}
