"use client";

import { useRef } from "react";
import { MapPin, Navigation } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes, maskReveal } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneState } from "@/hooks/useSceneState";
import { venue } from "@/data/event";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import Image from "next/image";
import { artwork } from "@/data/artwork";

/** Illustrated stand-in shown until `venue.mapEmbedUrl` is configured. */
function MapPlaceholder() {
  return (
    <svg viewBox="0 0 600 450" className="h-full w-full" role="img" aria-label="Illustrated map placeholder showing the ASIET campus">
      <rect width="600" height="450" fill="#F3DDB0" />
      <g stroke="#D58B13" strokeOpacity="0.25">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`v${i}`} x1={i * 55} y1="0" x2={i * 55} y2="450" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 55} x2="600" y2={i * 55} />
        ))}
      </g>
      <path d="M-20 380 C 120 330 160 400 280 350 C 400 300 460 360 620 300" stroke="#7FB7B2" strokeWidth="34" fill="none" />
      <path d="M-20 380 C 120 330 160 400 280 350 C 400 300 460 360 620 300" stroke="#147D78" strokeWidth="2" strokeDasharray="8 10" fill="none" opacity="0.6" />
      <text x="470" y="352" fontFamily="serif" fontSize="16" fill="#147D78" fontStyle="italic">river</text>
      <path data-draw d="M40 60 C 160 120 220 140 300 210 S 480 260 560 120" stroke="#B95631" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M300 0 V 450" stroke="#C47A3A" strokeWidth="8" opacity="0.6" />
      {[
        [120, 200, 60, 40],
        [400, 110, 70, 46],
        [420, 220, 50, 34],
        [160, 90, 46, 30],
      ].map(([x, y, w, h]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={w} height={h} rx="6" fill="#E9B97C" stroke="#5a2410" strokeOpacity="0.4" />
      ))}
      <g transform="translate(300 200)">
        <circle r="40" fill="#800D12" opacity="0.15" className="animate-glow" />
        <path d="M0 0 C -22 -26 -22 -56 0 -60 C 22 -56 22 -26 0 0 Z" fill="#800D12" stroke="#F9B900" strokeWidth="3" />
        <circle cy="-40" r="8" fill="#F9B900" />
      </g>
      <rect x="215" y="215" width="170" height="34" rx="17" fill="#FBEBD0" stroke="#D58B13" />
      <text x="300" y="237" textAnchor="middle" fontFamily="serif" fontWeight="bold" fontSize="15" fill="#800D12">ASIET Campus</text>
    </svg>
  );
}

export function Venue() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { stageEnabled, activeId } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".venue-info > *", { opacity: 0, y: 24, stagger: 0.1, duration: 0.8, delay: 0.15 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
    maskReveal(".venue-map", el.querySelector(".venue-map")!, "center");
    drawStrokes(el.querySelector(".venue-map")!, el.querySelector(".venue-map")!, "top 82%");
    gsap.fromTo(".venue-skyline", { yPercent: 60 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom bottom", scrub: true } });
  });

  return (
    <section
      id="venue"
      ref={root}
      aria-labelledby="venue-title"
      className={cn(
        "bg-cream-paper relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center pb-16 pt-[var(--nav-h)]" : "pb-[clamp(120px,15vw,270px)] pt-24 sm:pt-32",
      )}
    >
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-8 px-5 sm:px-8 md:grid-cols-2 lg:gap-16">
        <div
          data-scene-side={stageEnabled ? "left" : undefined}
          className={cn("venue-info", !stageEnabled && "lg:sticky lg:top-14 lg:self-start")}
        >
          <SectionHeading id="venue-title" eyebrow="The Venue" title={venue.name} align="left" />
          <p className="venue-address mt-5 flex items-start gap-3 text-base font-medium text-burgundy sm:text-lg max-md:mt-3 max-md:text-sm">
            <MapPin className="mt-1 shrink-0 text-terracotta" size={20} aria-hidden="true" />
            {venue.address}
          </p>
          <p className="venue-desc mt-3 leading-relaxed text-ink-soft max-md:mt-2 max-md:text-xs">{venue.description}</p>
          <div className="venue-cta mt-6 max-md:mt-3">
            <ButtonLink href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" variant="royal">
              Get Directions <Navigation size={16} aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
        <div
          data-scene-side={stageEnabled ? "right" : undefined}
          className={cn("venue-map gold-frame relative aspect-[4/3] overflow-hidden rounded-[28px] bg-cream p-2", stageEnabled && "max-md:aspect-[16/10]")}
        >
          <div className="h-full w-full overflow-hidden rounded-[22px]">
            {venue.mapEmbedUrl && (reduced || (stageEnabled && activeId === "venue")) ? (
              <iframe
                src={venue.mapEmbedUrl}
                title="Map showing the bootcamp venue"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <MapPlaceholder />
            )}
          </div>
        </div>
      </div>
      {/* fort wall along the bottom */}
      <div aria-hidden="true" className="venue-skyline pointer-events-none absolute inset-x-0 -bottom-1 h-[clamp(90px,12.5vw,240px)]">
        <Image src={artwork.fortWall.src} alt="" fill sizes="100vw" draggable={false} className="select-none object-cover object-[50%_100%] [mask-image:linear-gradient(to_bottom,#000_45%,transparent_100%)]" />
      </div>
    </section>
  );
}
