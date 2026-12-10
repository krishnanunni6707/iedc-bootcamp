"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "./ScrollController";
import { cn } from "@/lib/utils";

/**
 * Reusable masked word-by-word typography reveal synchronized forward and backward with scroll.
 */
export function ScrollTextReveal({
  text,
  children,
  className,
  stagger = 0.045,
  start = "top 94%",
  scrub = false,
}: {
  text?: string;
  children?: ReactNode;
  className?: string;
  stagger?: number;
  start?: string;
  scrub?: boolean | number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = typeof text === "string" ? text.split(/\s+/).filter(Boolean) : null;

  useSectionScroll(ref, ({ root }) => {
    const targets = root.querySelectorAll(".str-word");
    const list = targets.length ? targets : [root];
    gsap.fromTo(
      list,
      { yPercent: 112, opacity: 0, filter: "blur(4px)" },
      {
        yPercent: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.85,
        stagger,
        ease: scrub ? "none" : "power4.out",
        scrollTrigger: {
          trigger: root,
          start,
          ...(scrub ? { end: "top 48%", scrub } : { toggleActions: "play none none reverse" }),
        },
      },
    );
  });

  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {words
        ? words.map((word, idx) => (
            <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
              <span className="str-word inline-block">{word}</span>
              {idx < words.length - 1 ? "\u00A0" : ""}
            </span>
          ))
        : children}
    </span>
  );
}
