"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { GalleryPhoto } from "@/data/gallery";

export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();
  // A lone photo gets one wide frame instead of a third of a grid
  const single = photos.length === 1;

  useSectionScroll(root, ({ root: el }) => {
    const once = { trigger: el, start: "top 90%", toggleActions: "play none none reverse" };
    gsap.from(".sh-eyebrow, .sh-sub", { opacity: 0, y: 20, duration: 0.7, stagger: 0.1, scrollTrigger: once });
    if (el.querySelector(".gallery-item")) gsap.from(".gallery-item", { opacity: 0, y: 36, duration: 0.8, stagger: 0.07, scrollTrigger: once });
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
  });

  return (
    <section
      id="gallery"
      ref={root}
      aria-labelledby="gallery-title"
      className={cn(
        "bg-parchment relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center-safe pb-6 pt-[var(--nav-h)]" : "py-24 sm:py-32",
      )}
    >
      <div data-flow-track={stageEnabled ? "gallery" : undefined} className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="gallery-title"
          eyebrow="Gallery"
          title="Memories of the Court"
          titleInBeat={stageEnabled}
          subtitle={photos.length ? "Moments from our past bootcamps." : "Photos from our past bootcamps are coming soon."}
        />
        <ul className={cn("mt-5 grid gap-3 sm:mt-7 sm:gap-4", single ? "mx-auto max-w-3xl" : "grid-cols-2 lg:grid-cols-3")}>
          {photos.map((p) => (
            <li key={p.src} className={cn("gallery-item relative overflow-hidden rounded-2xl border-[3px] border-gold-deep bg-cream", single ? "aspect-[8/3]" : "aspect-[4/3]")}>
              <Image src={p.src} alt={p.alt} fill sizes={single ? "(min-width: 768px) 768px, 100vw" : "(min-width: 1024px) 360px, 50vw"} className="object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
