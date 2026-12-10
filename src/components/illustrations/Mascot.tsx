"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { MascotArt } from "@/components/illustrations/MascotArt";
import type { MascotPose } from "@/data/mascotEyes";
import { cn } from "@/lib/utils";
import { ArtImage } from "@/components/ui/ArtImage";

/**
 * The bootcamp mascot in one of his poses. Enters and reverses cleanly on scroll,
 * glides subtly with scroll depth, stands on a golden cloud, and tracks the cursor.
 */
export function Mascot({
  pose,
  className,
  flip = false,
  sizes = "200px",
  lift = true,
}: {
  pose: MascotPose;
  className?: string;
  flip?: boolean;
  sizes?: string;
  lift?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);

  useSectionScroll(root, ({ root: el }) => {
    const section = el.closest("section") ?? el;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 92%",
        toggleActions: "play none none reverse",
      },
    });
    gsap.set(el.querySelector(".mascot-seat"), { yPercent: -42 });
    gsap.set(el.querySelector(".mascot-shadow"), { xPercent: -50, yPercent: -62 });
    tl.fromTo(
      el.querySelectorAll(".mascot-cloud"),
      { opacity: 0, scale: 0.55, y: 30 },
      { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "power3.out" },
    ).fromTo(
      el.querySelector(".mascot-pop"),
      { y: 120, opacity: 0, rotate: flip ? 10 : -10, scale: 0.4 },
      { y: 0, opacity: 1, rotate: 0, scale: 1, duration: 1.0, ease: "back.out(1.7)" },
      0.22,
    );

    // Subtle bidirectional scroll glide while section crosses viewport
    gsap.fromTo(
      el,
      { y: 18, rotate: flip ? 2 : -2 },
      {
        y: -22,
        rotate: flip ? -2 : 2,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.8 },
      },
    );
  });

  return (
    <div ref={root} aria-hidden="true" className={cn("pointer-events-none", className)}>
      <div className="mascot-idle relative" style={lift ? { marginTop: "-34%", marginBottom: "34%" } : undefined}>
        <div className="mascot-cloud mascot-seat absolute top-full" style={{ left: "-25%", width: "150%", translate: "0 -42%" }}>
          <ArtImage
            name="cloudSeat"
            sizes={sizes}
            className="w-full"
            style={{
              filter:
                "saturate(1.35) drop-shadow(0 0 10px rgba(249,185,0,0.35)) drop-shadow(0 10px 12px rgba(87,5,11,0.2))",
            }}
          />
        </div>
        <div
          className="mascot-cloud mascot-shadow absolute left-1/2 top-full rounded-[50%]"
          style={{
            width: "62%",
            aspectRatio: "5 / 1",
            translate: "-50% -62%",
            background: "radial-gradient(closest-side, rgba(120,70,20,0.35), transparent)",
          }}
        />
        <div className="mascot-pop relative origin-bottom">
          <MascotArt pose={pose} sizes={sizes} flip={flip} className="w-full" imgClassName="drop-shadow-[0_14px_16px_rgba(87,5,11,0.28)]" />
        </div>
      </div>
    </div>
  );
}
