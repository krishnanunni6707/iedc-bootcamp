"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { cn } from "@/lib/utils";
import { OrnamentalDivider } from "./OrnamentalDivider";

/**
 * Full-width ornamental seam placed between two sections. It takes no height of its own:
 * it sits centred on the boundary, so both sections' backgrounds show around it.
 * The rules grow out from the centre and the ornament draws itself on scroll.
 */
export function SectionDivider({ light = false, className }: { light?: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useSectionScroll(root, ({ root: el }) => {
    const st = { trigger: el, start: "top 90%", toggleActions: "play none none reverse" };
    gsap.fromTo(".sd-rule-l", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.out", scrollTrigger: st });
    gsap.fromTo(".sd-rule-r", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.out", scrollTrigger: st });
    gsap.from(".sd-bead", { scale: 0, opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.4, ease: "back.out(3)", scrollTrigger: st });
    drawStrokes(el, el, "top 90%");
  });

  const rule = light ? "rgba(249,185,0,.75)" : "rgba(213,139,19,.7)";
  const bead = light ? "bg-gold" : "bg-gold-deep";

  return (
    <div aria-hidden="true" className={cn("pointer-events-none relative z-20 h-0", className)}>
      <div ref={root} className="absolute inset-x-0 top-0 flex -translate-y-1/2 items-center gap-3 px-4 sm:gap-5 sm:px-10">
        <span className={cn("sd-bead h-2 w-2 shrink-0 rotate-45", bead)} />
        <span
          className="sd-rule-l h-px flex-1 origin-right"
          style={{ background: `linear-gradient(90deg, transparent, ${rule} 30%, ${rule})` }}
        />
        <OrnamentalDivider light={light} className="h-10 w-56 shrink-0 sm:h-12 sm:w-80" />
        <span
          className="sd-rule-r h-px flex-1 origin-left"
          style={{ background: `linear-gradient(90deg, ${rule}, ${rule} 70%, transparent)` }}
        />
        <span className={cn("sd-bead h-2 w-2 shrink-0 rotate-45", bead)} />
      </div>
    </div>
  );
}
