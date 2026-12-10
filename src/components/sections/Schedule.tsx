"use client";

import { useRef } from "react";
import { Clock } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useIntroDone } from "@/hooks/useIntro";
import { useSceneState } from "@/hooks/useSceneState";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { schedule } from "@/data/schedule";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";
import { OrnamentLink, SideInstrument } from "@/components/illustrations/Instrument";

/* every day's items in one continuous list, so the cards keep alternating left / right */
const items = schedule.flatMap((d) => d.items.map((it) => ({ ...it, key: `${d.day}-${it.time}` })));

export function Schedule() {
  const root = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const done = useIntroDone();
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
    gsap.fromTo(".schedule-tail", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".schedule-tail", start: "top 90%", end: "bottom 60%", scrub: true } });
  });

  /* Timeline items (every day's items in one continuous timeline, no day labels) */
  useGSAP(
    () => {
      const list = listRef.current;
      if (!done || !list || stageEnabled) return;
      const items = gsap.utils.toArray<HTMLElement>(".tl-item", list);
      if (prefersReducedMotion()) {
        items.forEach((i) => i.classList.add("is-active"));
        return;
      }
      gsap.fromTo(
        ".tl-fill",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 65%", end: "bottom 55%", scrub: 0.4 } },
      );
      items.forEach((item, i) => {
        const card = item.querySelector(".tl-card");
        const time = item.querySelector(".tl-time");
        const fromLeft = i % 2 === 0;
        gsap.from(card, {
          opacity: 0,
          x: window.innerWidth >= 768 ? (fromLeft ? -70 : 70) : 40,
          y: 20,
          filter: "blur(4px)",
          duration: 0.85,
          delay: 0.16,
          scrollTrigger: { trigger: item, start: "top 86%", toggleActions: "play none none reverse" },
        });
        if (time) gsap.from(time, { opacity: 0, y: 16, duration: 0.75, delay: 0.24, scrollTrigger: { trigger: item, start: "top 86%", toggleActions: "play none none reverse" } });
        ScrollTrigger.create({
          trigger: item,
          start: "top 62%",
          onEnter: () => item.classList.add("is-active"),
          onLeaveBack: () => item.classList.remove("is-active"),
        });
      });
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [done, stageEnabled], revertOnUpdate: true },
  );



  return (
    <section
      id="schedule"
      ref={root}
      aria-labelledby="schedule-title"
      className={cn(
        "bg-cream-paper relative overflow-x-clip",
        stageEnabled ? "h-full overflow-hidden pt-[var(--nav-h)]" : "pb-10 pt-24 sm:pt-32",
      )}
    >
      <div aria-hidden="true" className="pattern-jaali pointer-events-none absolute inset-0 opacity-25" />
      <div data-flow-track={stageEnabled ? "schedule" : undefined} className={cn("relative mx-auto max-w-6xl px-5 sm:px-8", stageEnabled && "pb-16 pt-6")}>
        <div className={cn("relative z-20 pb-8 pt-3", !stageEnabled && "lg:sticky lg:top-0")}>
          {!stageEnabled && (
            <div
              aria-hidden="true"
              className="bg-cream-paper pointer-events-none absolute -inset-x-6 -top-4 bottom-0 z-0"
              style={{
                backgroundColor: "#fbebd0",
                WebkitMaskImage: "linear-gradient(to bottom, #000 calc(100% - 28px), transparent)",
                maskImage: "linear-gradient(to bottom, #000 calc(100% - 28px), transparent)",
              }}
            />
          )}
          <div data-scene-side={stageEnabled ? "left" : undefined}>
            <AnimatedCharacter
              poses={["mascotPointing", "mascotThumbsUp"]}
              lift={false}
              xFrom={-12}
              xTo={10}
              yFrom={10}
              yTo={-10}
              className="absolute left-0 top-2 z-10 hidden w-28 lg:block xl:-left-6 xl:w-32"
            />
          </div>
          <SectionHeading
            id="schedule-title"
            eyebrow="Event Schedule"
            title="The Royal Itinerary"
            className="z-10"
          />
        </div>
        <p className="sh-sub mx-auto mt-1 max-w-2xl text-center text-base leading-relaxed text-ink-soft sm:text-lg">
          A day-by-day journey from the welcome ceremony to the final pitches. Timings are placeholders and will be updated.
        </p>


        <div className="relative mt-14">
          {/* court instruments at the screen edges beside the timeline (xl screens), about one per screen;
              ornamental gold chains link sitar to dhol (right) and tabla to harmonium (left) */}
          <div data-scene-side={stageEnabled ? "left" : undefined} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-[calc(50%-50vw)] top-0 hidden w-[calc(50vw-24rem)] xl:block">
            <OrnamentLink top="calc(30% + 11vw)" bottom="calc(18% + 1rem)" />
            <SideInstrument name="tabla" width="min(16vw,270px)" top="30%" className="absolute left-1/2 -translate-x-1/2" />
            <SideInstrument name="harmonium" width="min(17vw,280px)" top="82%" className="absolute left-1/2 -translate-x-1/2" />
          </div>
          <div data-scene-side={stageEnabled ? "right" : undefined} aria-hidden="true" className="pointer-events-none absolute bottom-0 right-[calc(50%-50vw)] top-0 hidden w-[calc(50vw-24rem)] xl:block">
            <OrnamentLink top="calc(2% + 26vw)" bottom="calc(44% + 1rem)" />
            <SideInstrument name="sitar" width="min(17vw,270px)" tilt={-6} sizes="300px" top="2%" className="absolute left-1/2 -translate-x-1/2" />
            <SideInstrument name="dhol" width="min(16vw,270px)" top="56%" className="absolute left-1/2 -translate-x-1/2" />
          </div>
          <ol ref={listRef} className="relative space-y-10 md:space-y-14 xl:mx-auto xl:max-w-3xl">
            {/* golden spine */}
            <span aria-hidden="true" className="absolute bottom-0 left-[19px] top-0 w-[3px] rounded-full bg-gold-deep/25 md:left-1/2 md:-ml-[1.5px]" />
            <span
              aria-hidden="true"
              className="tl-fill absolute bottom-0 left-[19px] top-0 w-[3px] origin-top rounded-full bg-[linear-gradient(180deg,#F9B900,#D58B13)] shadow-[0_0_12px_rgba(249,185,0,.8)] md:left-1/2 md:-ml-[1.5px]"
            />
            {items.map((item, i) => {
              const left = i % 2 === 0;
              return (
                <li key={item.key} className="tl-item group relative grid grid-cols-[40px_1fr] items-start gap-4 md:grid-cols-[1fr_56px_1fr] md:gap-6">
                  {/* time (desktop: opposite side of the card — hidden until flow line hits this diamond) */}
                  <div className={cn("hidden md:flex md:items-center md:pt-5", left ? "md:order-3 md:justify-start" : "md:order-1 md:justify-end")}>
                    <span
                      className={cn(
                        "tl-time inline-flex items-center gap-2 rounded-full border border-gold-deep/50 bg-cream px-4 py-1.5 font-accent text-sm font-bold tracking-wider text-burgundy transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        stageEnabled &&
                          (left
                            ? "pointer-events-none -translate-x-5 scale-90 opacity-0 group-[.is-active]:pointer-events-auto group-[.is-active]:translate-x-0 group-[.is-active]:scale-100 group-[.is-active]:opacity-100"
                            : "pointer-events-none translate-x-5 scale-90 opacity-0 group-[.is-active]:pointer-events-auto group-[.is-active]:translate-x-0 group-[.is-active]:scale-100 group-[.is-active]:opacity-100"),
                      )}
                    >
                      <Clock size={15} className="text-terracotta" aria-hidden="true" />
                      {item.time}
                    </span>
                  </div>
                  {/* marker */}
                  <div className="relative flex justify-center pt-5 md:order-2">
                    <span
                      aria-hidden="true"
                      className="tl-diamond relative z-10 block h-5 w-5 rotate-45 border-[3px] border-gold-deep bg-maroon shadow-[0_0_0_4px_#FBEBD0] transition-all duration-500 group-[.is-active]:scale-125 group-[.is-active]:bg-gold group-[.is-active]:shadow-[0_0_0_4px_#FBEBD0,0_0_18px_4px_rgba(249,185,0,.7)]"
                    />
                  </div>
                  <div className={cn(left ? "md:order-1" : "md:order-3")}>
                    <div
                      className={cn(
                        "tl-card relative rounded-2xl border-2 border-gold-deep/60 bg-cream p-5 shadow-[0_18px_40px_-28px_rgba(87,5,11,.8)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-[.is-active]:border-gold-deep sm:p-6",
                        left ? "md:text-right" : "md:text-left",
                        stageEnabled &&
                          (left
                            ? "pointer-events-none max-md:-translate-x-5 md:translate-x-8 scale-95 opacity-0 group-[.is-active]:pointer-events-auto group-[.is-active]:translate-x-0 group-[.is-active]:scale-100 group-[.is-active]:opacity-100"
                            : "pointer-events-none -translate-x-8 scale-95 opacity-0 group-[.is-active]:pointer-events-auto group-[.is-active]:translate-x-0 group-[.is-active]:scale-100 group-[.is-active]:opacity-100"),
                      )}
                    >
                      <span className="mb-2 inline-flex items-center gap-1.5 font-accent text-xs font-bold tracking-wider text-terracotta md:hidden">
                        <Clock size={13} aria-hidden="true" />
                        {item.time}
                      </span>
                      <h3 className="font-heading text-xl leading-snug text-maroon sm:text-2xl">{item.title}</h3>
                      <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{item.description}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* the timeline flows on into the speakers section */}
        <div aria-hidden="true" className="mt-12 flex justify-center">
          <span className="schedule-tail block h-28 w-[3px] origin-top rounded-full bg-[linear-gradient(180deg,#D58B13,#F9B900)]" />
        </div>
      </div>
    </section>
  );
}
