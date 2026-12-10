"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { ArtImage } from "@/components/ui/ArtImage";
import { cn } from "@/lib/utils";

/**
 * A court instrument beside the timeline. Only opacity animates: it fades in as it scrolls
 * into view and fades out as it scrolls away (scrubbed, both directions). No movement.
 * Position the wrapper with `className`; `width` sets the instrument size.
 */
export function SideInstrument({
  name,
  className,
  width,
  sizes = "340px",
  tilt = 0,
  top,
}: {
  name: "sitar" | "tabla" | "dhol" | "harmonium";
  /** CSS top (for absolutely positioned use) */
  top?: string;
  className?: string;
  /** CSS width of the instrument */
  width: string;
  sizes?: string;
  /** resting rotation of the instrument in degrees */
  tilt?: number;
}) {
  const root = useRef<HTMLDivElement>(null);

  useSectionScroll(root, ({ root: el }) => {
    gsap
      .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 } })
      .fromTo(el.querySelector(".side-item"), { opacity: 0 }, { opacity: 1, duration: 0.3 })
      .to(el.querySelector(".side-item"), { opacity: 1, duration: 0.4 })
      .to(el.querySelector(".side-item"), { opacity: 0, duration: 0.3 });
  });

  return (
    <div ref={root} aria-hidden="true" className={cn("pointer-events-none", className)} style={top ? { top } : undefined}>
      <div className="side-item" style={{ width, rotate: `${tilt}deg` }}>
        <ArtImage
          name={name}
          sizes={sizes}
          className="w-full"
          imgClassName="drop-shadow-[0_10px_8px_rgba(87,5,11,0.35)]"
        />
      </div>
    </div>
  );
}

/**
 * Ornamental gold chain that links two instruments stacked in the same gutter: it runs
 * vertically from `top` (bottom of the upper instrument) to `bottom` (top of the lower one).
 * Drawn downward as you scroll; the beads and end knots pop in as it passes.
 */
export function OrnamentLink({ top, bottom, className }: { top: string; bottom: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
    });
    tl.fromTo(el.querySelector(".link-knot-top"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.05, ease: "back.out(3)" })
      .fromTo(el.querySelector(".link-line"), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
      .fromTo(el.querySelectorAll(".link-bead"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.08, stagger: 0.27, ease: "back.out(3)" }, 0.18)
      .fromTo(el.querySelector(".link-knot-bottom"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.05, ease: "back.out(3)" }, 0.95);
  });

  const beads = [0.2, 0.4, 0.6, 0.8];
  const knot = "absolute left-1/2 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full border-2 border-gold-deep bg-maroon shadow-[0_0_0_3px_#FBEBD0]";
  return (
    <div ref={root} aria-hidden="true" className={cn("pointer-events-none absolute left-1/2 w-12 -translate-x-1/2", className)} style={{ top, bottom }}>
      <div className="link-line absolute inset-0 origin-top">
        <svg viewBox="0 0 40 1000" preserveAspectRatio="none" className="h-full w-full overflow-visible">
          {/* twisted pair of gold waves */}
          <path d="M20 0 C 4 125, 36 250, 20 375 S 4 625, 20 750 S 36 1000, 20 1000" fill="none" stroke="#D58B13" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <path d="M20 0 C 36 125, 4 250, 20 375 S 36 625, 20 750 S 4 1000, 20 1000" fill="none" stroke="#F9B900" strokeWidth="1.4" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {beads.map((b, i) => (
        <span
          key={b}
          className={cn(
            "link-bead absolute left-1/2 block -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-gold-deep shadow-[0_0_8px_rgba(249,185,0,.6)]",
            i % 2 ? "h-3 w-3 bg-gold" : "h-4 w-4 bg-maroon",
          )}
          style={{ top: `${b * 100}%` }}
        />
      ))}
      <span className={cn(knot, "link-knot-top top-0 -translate-y-1/2")}>
        <span className="block h-2 w-2 rotate-45 bg-gold" />
      </span>
      <span className={cn(knot, "link-knot-bottom bottom-0 translate-y-1/2")}>
        <span className="block h-2 w-2 rotate-45 bg-gold" />
      </span>
    </div>
  );
}
