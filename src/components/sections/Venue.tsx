"use client";

import { useRef } from "react";
import { MapPin, Navigation } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes, maskReveal } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { venue } from "@/data/event";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { ClothCampusMap } from "@/components/ui/ClothCampusMap";
import Image from "next/image";
import { artwork } from "@/data/artwork";

export function Venue() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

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
        stageEnabled ? "flex h-full flex-col justify-center-safe pb-14 pt-[var(--nav-h)] sm:pb-16" : "pb-[clamp(120px,15vw,270px)] pt-24 sm:pt-32",
      )}
    >
      <div data-flow-track={stageEnabled ? "venue" : undefined} className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-4 px-5 sm:gap-8 sm:px-8 md:grid-cols-2 lg:gap-16">
        <div
          data-scene-side={stageEnabled ? "left" : undefined}
          className={cn("venue-info", !stageEnabled && "lg:sticky lg:top-14 lg:self-start")}
        >
          <SectionHeading
            id="venue-title"
            eyebrow="The Venue"
            title={venue.name}
            titleInBeat={stageEnabled}
            align="left"
            className={cn(stageEnabled && "[&_.sh-title]:max-md:text-[1.75rem] [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6")}
          />
          <p className="venue-address mt-5 flex items-start gap-2.5 text-base font-medium text-burgundy sm:gap-3 sm:text-lg max-md:mt-2.5 max-md:text-xs">
            <MapPin className="mt-0.5 shrink-0 text-terracotta sm:mt-1" size={18} aria-hidden="true" />
            {venue.address}
          </p>
          <p className="venue-desc mt-3 leading-relaxed text-ink-soft max-md:mt-2 max-md:text-xs">{venue.description}</p>
          <div className="venue-cta mt-6 max-md:mt-3.5">
            <ButtonLink href={venue.directionsUrl} target="_blank" rel="noopener noreferrer" variant="royal">
              Get Directions <Navigation size={16} aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
        <div
          data-scene-side={stageEnabled ? "right" : undefined}
          className="venue-map relative"
        >
          <ClothCampusMap />
        </div>
      </div>
      {/* fort wall along the bottom */}
      <div aria-hidden="true" className="venue-skyline pointer-events-none absolute inset-x-0 -bottom-1 h-[clamp(56px,11vw,220px)]">
        <Image src={artwork.fortWall.src} alt="" fill sizes="100vw" draggable={false} className="select-none object-cover object-[50%_100%] [mask-image:linear-gradient(to_bottom,#000_45%,transparent_100%)]" />
      </div>
    </section>
  );
}
