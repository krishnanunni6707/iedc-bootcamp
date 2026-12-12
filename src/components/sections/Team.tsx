"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { team } from "@/data/team";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Portrait } from "./Speakers";
import { HangingLamp, LampRail, LampRing, LAMP_HOOK_Y } from "@/components/illustrations/HangingLamp";

export function Team() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
    gsap.utils.toArray<HTMLElement>(".team-group", el).forEach((g) => {
      gsap.from(g.querySelector(".team-label"), { opacity: 0, letterSpacing: "0.8em", duration: 0.9, delay: 0.16, scrollTrigger: { trigger: g, start: "top 88%", toggleActions: "play none none reverse" } });
      gsap.from(g.querySelectorAll(".team-member"), { opacity: 0, y: 36, scale: 0.9, filter: "blur(4px)", stagger: 0.07, duration: 0.8, delay: 0.22, ease: "back.out(1.6)", scrollTrigger: { trigger: g, start: "top 88%", toggleActions: "play none none reverse" } });
    });
    gsap.from(".team-lantern", { opacity: 0, duration: 1.0, stagger: 0.2, scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" } });
  });

  return (
    <section
      id="team"
      ref={root}
      aria-labelledby="team-title"
      className={cn(
        "bg-parchment relative overflow-x-clip",
        stageEnabled ? "h-full overflow-hidden pt-[var(--nav-h)]" : "py-24 sm:py-32",
      )}
    >
      {/* lamps hung from brass rails at the top corners */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden sm:block">
        {(["left", "right"] as const).map((side, i) => (
          <div key={side} data-scene-side={stageEnabled ? side : undefined}>
            <LampRail side={side} reach="calc(6% + 72px)" />
            <div className="absolute w-10" style={{ [side]: "6%", top: LAMP_HOOK_Y }}>
              <LampRing />
              <div className="team-lantern">
                <HangingLamp chain={i ? 120 : 70} delay={`${i * 0.8}s`} className="w-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div data-flow-track={stageEnabled ? "team" : undefined} className={cn("relative z-10 mx-auto max-w-6xl px-5 sm:px-8", stageEnabled && "pb-20 pt-4 sm:pb-12 sm:pt-6")}>
        <div className={cn("relative", !stageEnabled && "isolate z-30 pb-10 pt-3 lg:sticky lg:top-0")}>
          {!stageEnabled && (
            <div
              aria-hidden="true"
              className="bg-parchment pointer-events-none absolute -inset-x-6 -top-4 bottom-0 z-0"
              style={{
                backgroundColor: "#f8e5bf",
                WebkitMaskImage: "linear-gradient(to bottom, #000 calc(100% - 28px), transparent)",
                maskImage: "linear-gradient(to bottom, #000 calc(100% - 28px), transparent)",
              }}
            />
          )}
          <SectionHeading
            id="team-title"
            eyebrow="Organising Team"
            title="The Keepers of the Court"
            titleInBeat={stageEnabled}
            className={cn("z-10", stageEnabled && "[&_.sh-title]:max-md:text-[1.7rem] [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6")}
          />
        </div>
        <p className="sh-sub mx-auto mt-1 max-w-2xl text-center text-xs leading-relaxed text-ink-soft sm:text-base lg:text-lg">
          The faculty and student team bringing IEDC Bootcamp to life. Names and photos will be updated.
        </p>
        <div className={cn(stageEnabled ? "mt-5 space-y-7 sm:mt-8 sm:space-y-10" : "mt-14 space-y-16")}>
          {team.map((g) => (
            <div key={g.group} className="team-group">
              <div className="team-row-head flex items-center justify-center gap-4">
                <span aria-hidden="true" className="h-px w-8 bg-gold-deep sm:w-20" />
                <h3 className="team-label text-center font-accent text-xs font-bold tracking-[0.26em] text-terracotta uppercase sm:text-sm sm:tracking-[0.3em]">{g.group}</h3>
                <span aria-hidden="true" className="h-px w-8 bg-gold-deep sm:w-20" />
              </div>
              <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-6 sm:mt-8 sm:gap-x-8 sm:gap-y-10">
                {g.members.map((m, i) => (
                  <li key={i} className="team-member group w-32 text-center sm:w-40">
                    <div className="transition-transform duration-500 group-hover:-translate-y-1.5">
                      <Portrait person={m} size="sm" />
                    </div>
                    <p className="mt-2.5 font-heading text-base leading-tight text-maroon sm:mt-4 sm:text-lg">{m.name}</p>
                    <p className="mt-1 text-[11px] font-medium tracking-wide text-ink-soft sm:text-xs">{m.designation}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
