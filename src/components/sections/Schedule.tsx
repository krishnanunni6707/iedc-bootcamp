"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, MapPin } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { schedule } from "@/data/schedule";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";
import { GlobeCdn, type CdnArc, type CdnMarker } from "@/components/ui/cobe-globe-cdn";

/* Flatten all days into sequential itinerary entries + old-world map coordinates */
const items = schedule.flatMap((d, dIdx) =>
  d.items.map((it, iIdx) => ({
    ...it,
    day: d.day,
    key: `ev-${dIdx}-${iIdx}`,
  })),
);

const EVENT_MARKERS: CdnMarker[] = items.map((it) => ({
  id: it.key,
  location: it.coords,
  region: it.region,
  title: it.title,
  time: it.time,
}));

const EVENT_ARCS: CdnArc[] = items.slice(0, -1).map((it, idx) => ({
  id: `ev-arc-${idx}`,
  from: it.coords,
  to: items[idx + 1].coords,
}));

export function Schedule() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

  const [activeIdx, setActiveIdx] = useState(0);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(items[0]?.coords ?? null);

  const selectEvent = useCallback((idx: number) => {
    const clamped = ((idx % items.length) + items.length) % items.length;
    setActiveIdx(clamped);
    // Fresh tuple triggers smooth rotation even when re-focusing after a manual globe drag
    setFocusCoords([...items[clamped].coords]);
  }, []);

  const handleMarkerSelect = useCallback(
    (id: string) => {
      const idx = items.findIndex((it) => it.key === id);
      if (idx >= 0) selectEvent(idx);
    },
    [selectEvent],
  );

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3")
      .from(".schedule-globe-panel", { opacity: 0, scale: 0.94, y: 28, duration: 0.9, ease: "power3.out" }, "-=0.35")
      .from(".schedule-event-card", { opacity: 0, x: 40, duration: 0.8, ease: "power3.out" }, "-=0.55");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
  });

  const activeItem = items[activeIdx] ?? items[0];

  return (
    <section
      id="schedule"
      ref={root}
      aria-labelledby="schedule-title"
      className={cn(
        "bg-cream-paper relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center overflow-hidden pb-6 pt-[var(--nav-h)]" : "pb-24 pt-24 sm:pt-32",
      )}
    >
      <div aria-hidden="true" className="pattern-jaali pointer-events-none absolute inset-0 opacity-25" />

      {/* 3-Column Stage: Left Title + Mascot | Center Enlarged Old-Map Globe | Right Event Card */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] items-center gap-3 px-5 sm:gap-5 sm:px-8 lg:grid-cols-[minmax(220px,290px)_1fr_minmax(270px,330px)] lg:gap-5 xl:gap-8">
        {/* Left: Section Heading, Intro & Pointing Mascot safely below text */}
        <div className="relative z-20 flex flex-col items-center text-center lg:items-start lg:text-left">
          <SectionHeading
            id="schedule-title"
            eyebrow="Event Schedule"
            title="The Royal Itinerary"
            align="left"
            className={cn(
              "z-10 max-lg:text-center [&_.sh-divider]:max-lg:mx-auto [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6 [&_.sh-title]:max-md:text-[1.7rem]",
              stageEnabled && "[&_.sh-title]:lg:text-[clamp(1.95rem,3vw,2.9rem)]",
            )}
          />
          <p className="sh-sub mt-3 max-w-xs text-xs leading-relaxed text-ink-soft sm:text-sm max-md:mt-1.5 lg:text-[0.95rem]">
            Drag the antique globe or select any pinned landmark to explore all 12 bootcamp events.
          </p>
          <div data-scene-side={stageEnabled ? "left" : undefined} className="mt-7 hidden pb-6 lg:block">
            <AnimatedCharacter
              poses={["mascotPointing", "mascotThumbsUp"]}
              lift={false}
              xFrom={-8}
              xTo={8}
              yFrom={6}
              yTo={-6}
              className="w-24 xl:w-28"
            />
          </div>
        </div>

        {/* Center: Enlarged Full-Height Antique Cartographic Globe */}
        <div className="schedule-globe-panel relative z-10 flex items-center justify-center py-1 lg:py-2">
          <GlobeCdn
            variant="vintage"
            markers={EVENT_MARKERS}
            arcs={EVENT_ARCS}
            speed={0.002}
            activeMarkerId={activeItem.key}
            focusLocation={focusCoords}
            onMarkerSelect={handleMarkerSelect}
            showArcBadges={false}
            className="w-[min(68vw,34svh,290px)] sm:w-[min(56vw,42svh,390px)] lg:w-[min(47vw,78svh,700px)]"
          />
        </div>

        {/* Right: Active Event Card + Landmark Stepper */}
        <div
          data-scene-side={stageEnabled ? "right" : undefined}
          className="schedule-event-card relative z-20 mx-auto w-full max-w-md lg:max-w-none"
        >
          <div className="bg-cream-paper/95 rounded-2xl border-2 border-gold-deep/75 p-3.5 shadow-[0_24px_48px_-16px_rgba(87,5,11,0.45),inset_0_0_24px_rgba(249,185,0,0.08)] backdrop-blur-md sm:rounded-3xl sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-gold-deep/30 pb-2 sm:pb-3">
              <span className="inline-flex items-center gap-1.5 font-accent text-[0.62rem] font-bold tracking-[0.2em] text-terracotta uppercase sm:text-[0.68rem]">
                <Compass size={12} aria-hidden="true" />
                {activeItem.day} · {activeItem.time}
              </span>
              <span className="rounded-full border border-gold-deep/45 bg-cream px-2 py-0.5 font-accent text-[0.62rem] font-bold tracking-wider text-maroon sm:px-2.5 sm:text-[0.65rem]">
                {activeIdx + 1} / {items.length}
              </span>
            </div>

            <div className="mt-2.5 sm:mt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-maroon/10 px-2.5 py-0.5 font-accent text-[0.6rem] font-bold tracking-[0.16em] text-maroon uppercase sm:px-3 sm:py-1 sm:text-[0.64rem]">
                <MapPin size={11} className="text-terracotta" aria-hidden="true" />
                {activeItem.region}
              </span>
              <h3 className="mt-1.5 font-heading text-lg leading-snug text-maroon sm:mt-3 sm:text-2xl lg:text-[1.65rem]">
                {activeItem.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft sm:mt-2.5 sm:line-clamp-none sm:text-[0.95rem]">
                {activeItem.description}
              </p>
            </div>

            {/* Navigation Arrows & Landmark Dots */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-gold-deep/30 pt-2.5 sm:mt-5 sm:gap-3 sm:pt-4">
              <button
                type="button"
                aria-label="Previous event on globe"
                onClick={() => selectEvent(activeIdx - 1)}
                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-gold-deep/65 bg-cream text-maroon transition hover:border-gold hover:bg-maroon hover:text-gold sm:h-9 sm:w-9"
              >
                <ChevronLeft size={15} />
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5" role="tablist" aria-label="Select event stop">
                {items.map((it, idx) => {
                  const isCurrent = idx === activeIdx;
                  return (
                    <button
                      key={it.key}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`${it.day} ${it.time}: ${it.title}`}
                      onClick={() => selectEvent(idx)}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-all duration-300",
                        isCurrent ? "w-5 bg-maroon ring-1 ring-gold" : "w-2 bg-gold-deep/45 hover:bg-terracotta",
                      )}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next event on globe"
                onClick={() => selectEvent(activeIdx + 1)}
                className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-gold-deep/65 bg-cream text-maroon transition hover:border-gold hover:bg-maroon hover:text-gold"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
