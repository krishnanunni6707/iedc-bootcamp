"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { RosePetals } from "@/components/animation/RosePetals";
import { useSceneState } from "@/hooks/useSceneState";
import { getSceneFrame, subscribeSceneFrame } from "@/lib/sceneState";
import { SCENES } from "@/data/scenes";
import { speakers, type Person } from "@/data/speakers";
import { cn, initials } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkedinIcon } from "@/components/ui/BrandIcons";
import { ArtImage } from "@/components/ui/ArtImage";
import { HangingLamp, LampRail, LampRing, LAMP_HOOK_Y } from "@/components/illustrations/HangingLamp";

/** Gold arch-framed portrait with an illustrated placeholder when no photo is set. */
export function Portrait({ person, size = "lg" }: { person: Person; size?: "lg" | "sm" }) {
  const lg = size === "lg";
  return (
    <div className={lg ? "relative mx-auto aspect-[4/5] w-full max-w-[240px]" : "relative mx-auto h-28 w-28"}>
      <div
        className={
          lg
            ? "absolute inset-0 rounded-t-[999px] rounded-b-2xl border-[3px] border-gold-deep bg-cream p-2 shadow-[0_24px_40px_-24px_rgba(87,5,11,.8)]"
            : "absolute inset-0 rounded-full border-[3px] border-gold-deep bg-cream p-1.5 shadow-[0_14px_24px_-14px_rgba(87,5,11,.8)]"
        }
      >
        <div className={`portrait-inner relative h-full w-full overflow-hidden ${lg ? "rounded-t-[999px] rounded-b-xl" : "rounded-full"} border border-gold/70`}>
          {person.image ? (
            <Image src={person.image} alt={`Portrait of ${person.name}`} fill sizes="240px" className="object-cover" loading="lazy" />
          ) : (
            <div className="absolute inset-0 bg-[linear-gradient(180deg,#F8C77E_0%,#EE9A55_60%,#B95631_100%)]" role="img" aria-label={`Placeholder portrait for ${person.name}`}>
              <div className="pattern-jaali absolute inset-0 opacity-40" />
              <svg viewBox="0 0 100 120" className="absolute inset-x-0 bottom-0 w-full" aria-hidden="true">
                <circle cx="50" cy="48" r="20" fill="#800D12" opacity="0.85" />
                <path d="M12 120 C 14 88 32 76 50 76 C 68 76 86 88 88 120 Z" fill="#800D12" opacity="0.85" />
              </svg>
              {lg && <span className="absolute left-1/2 top-[33%] -translate-x-1/2 font-display text-2xl text-burgundy">{initials(person.name)}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* hanging lamps at the section edges: side, offset, width, chain, sway delay, visibility */
const lamps = [
  { side: "left", x: "2.5%", w: 52, c: 50, d: "0s", cls: "hidden lg:block" },
  { side: "left", x: "8.5%", w: 42, c: 130, d: "1s", cls: "hidden lg:block" },
  { side: "right", x: "2.5%", w: 52, c: 50, d: "0.5s", cls: "hidden lg:block" },
  { side: "right", x: "8.5%", w: 42, c: 130, d: "1.5s", cls: "hidden lg:block" },
  { side: "left", x: "4%", w: 30, c: 30, d: "0.3s", cls: "lg:hidden" },
  { side: "right", x: "4%", w: 30, c: 30, d: "1.2s", cls: "lg:hidden" },
];

export function Speakers() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();
  const [petalsActive, setPetalsActive] = useState(false);

  useEffect(() => {
    const sync = () => {
      const f = getSceneFrame();
      const next = stageEnabled && SCENES[f.activeIndex]?.id === "speakers" && f.sceneSettled;
      setPetalsActive((prev) => (prev === next ? prev : next));
    };
    sync();
    return subscribeSceneFrame(sync);
  }, [stageEnabled]);

  useSectionScroll(root, ({ root: el, isDesktop }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".speakers-lotus", { scale: 0, opacity: 0, duration: 0.8, ease: "back.out(2)" })
      .from(".speakers-moon-l", { opacity: 0, x: -80, rotate: -12, duration: 1.2, ease: "power3.out" }, "<")
      .from(".speakers-moon-r", { opacity: 0, x: 80, rotate: 12, duration: 1.2, ease: "power3.out" }, "<")
      .from(".speakers-lamp", { opacity: 0, duration: 1.0, stagger: 0.1 }, "<0.1")
      .from(".speakers-cloud", { opacity: 0, duration: 1.2 }, "<0.2")
      .from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 }, "<0.2")
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");

    if (isDesktop) {
      gsap.to(".speakers-moons", { y: 90, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    }

    const cards = gsap.utils.toArray<HTMLElement>(".speaker-card", el);
    gsap.from(cards, { opacity: 0, y: 65, filter: "blur(5px)", stagger: 0.12, duration: 0.9, delay: 0.22, scrollTrigger: { trigger: ".speakers-grid", start: "top 86%", toggleActions: "play none none reverse" } });
    gsap.fromTo(
      ".speaker-card .portrait-inner",
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut", stagger: 0.12, delay: 0.35, scrollTrigger: { trigger: ".speakers-grid", start: "top 86%", toggleActions: "play none none reverse" } },
    );
  });

  return (
    <section
      id="speakers"
      ref={root}
      aria-labelledby="speakers-title"
      className={cn(
        "bg-cream-paper relative isolate overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center-safe pb-6 pt-[var(--nav-h)]" : "pb-28 pt-4 sm:pb-36",
      )}
    >
      <RosePetals active={petalsActive} />

      {/* clouds: the mascot leaning on a crescent cloud moon (left) and a plain crescent (right) up top, smaller drifting clouds below them */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {/* moons start where the lamp rails end (8.5% + 70px); below xl there is no room for both */}
        <div className={cn("speakers-moons absolute inset-x-0 hidden xl:block", stageEnabled ? "top-14" : "top-0 lg:sticky lg:top-4")}>
          <div data-scene-side={stageEnabled ? "left" : undefined} className="speakers-moon-l absolute" style={{ left: "calc(8.5% + 84px)", top: "1.5rem", width: "min(11vw, 240px)" }}>
            <ArtImage name="moonMascot" sizes="240px" className="w-full" imgClassName="drop-shadow-[0_12px_16px_rgba(87,5,11,0.18)]" />
          </div>
          <div data-scene-side={stageEnabled ? "right" : undefined} className="speakers-moon-r absolute" style={{ right: "calc(8.5% + 84px)", top: "2rem", width: "min(11vw, 260px)" }}>
            <ArtImage name="cloud2" sizes="260px" className="w-full -scale-x-100" />
          </div>
        </div>
        <div className="speakers-cloud absolute hidden xl:block" style={{ left: "calc(5vw + 1rem)", top: "min(24vw, 360px)", width: "min(15vw, 230px)" }}>
          <ArtImage name="cloud1" sizes="230px" className="cloud-drift w-full opacity-90" />
        </div>
        <div className="speakers-cloud absolute hidden xl:block" style={{ right: "calc(4vw + 1rem)", top: "min(27vw, 400px)", width: "min(16vw, 250px)" }}>
          <ArtImage name="cloud1" sizes="250px" className="cloud-drift cloud-drift-alt w-full -scale-x-100 opacity-90" />
        </div>
      </div>

      {/* hanging lamps at the edges, each chain hooked to a ring on a brass rail */}
      <div aria-hidden="true" className="speakers-lamps pointer-events-none absolute inset-x-0 top-0 z-10">
        {(["left", "right"] as const).map((side) => (
          <div key={side} data-scene-side={stageEnabled ? side : undefined}>
            <LampRail side={side} reach="calc(8.5% + 70px)" className="hidden lg:block" />
            <LampRail side={side} reach="calc(4% + 52px)" className="lg:hidden" />
          </div>
        ))}
        {lamps.map((p, i) => (
          <div key={i} data-scene-side={stageEnabled ? p.side : undefined} className={`absolute ${p.cls}`} style={{ [p.side]: p.x, width: p.w, top: LAMP_HOOK_Y }}>
            <LampRing />
            <div className="speakers-lamp">
              <HangingLamp chain={p.c} delay={p.d} className="w-full" />
            </div>
          </div>
        ))}
      </div>

      <div data-flow-track={stageEnabled ? "speakers" : undefined} className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <ArtImage name="lotusBloom" sizes="140px" className={cn("speakers-lotus mx-auto", stageEnabled ? "mb-2 w-20 sm:w-24 max-md:mb-1 max-md:w-14" : "-mt-2 mb-6 w-28 sm:w-32")} />
        <div className={cn("relative", !stageEnabled && "isolate z-30 pb-10 pt-3 lg:sticky lg:top-0")}>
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
          <SectionHeading
            id="speakers-title"
            eyebrow="Speakers & Mentors"
            title="Voices of the Court"
            titleInBeat={stageEnabled}
            className={cn("z-10", stageEnabled && "[&_.sh-title]:max-md:text-[1.7rem] [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1 [&_.sh-divider]:max-md:h-6 [&_.sh-title]:lg:text-[clamp(2rem,4vw,3.3rem)]")}
          />
        </div>
        <p className={cn("sh-sub mx-auto max-w-2xl text-center leading-relaxed text-ink-soft", stageEnabled ? "mt-1.5 text-sm sm:text-base max-md:mt-1 max-md:text-xs max-md:line-clamp-2" : "mt-1 text-base sm:text-lg")}>
          Founders, engineers and mentors who will guide you through the bootcamp. Speaker details will be announced soon.
        </p>
        <ul
          className={cn(
            "speakers-grid relative z-10 grid",
            stageEnabled
              ? "mt-6 gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-6 max-md:mt-3 max-md:grid-cols-2 max-md:gap-x-3 max-md:gap-y-2.5"
              : "mt-16 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8",
          )}
        >
          {speakers.map((s, i) => (
            <li
              key={i}
              className="speaker-card group text-center"
            >
              <div className={cn("transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2", stageEnabled && "mx-auto max-w-[92px] sm:max-w-[165px] lg:max-w-[200px]")}>
                <Portrait person={s} />
              </div>
              <h3 className={cn("font-heading text-maroon", stageEnabled ? "mt-3 text-xl max-md:mt-1.5 max-md:text-sm" : "mt-6 text-2xl")}>{s.name}</h3>
              <p className="mt-1 font-accent text-xs font-bold tracking-[0.18em] text-terracotta uppercase max-md:mt-0.5 max-md:text-[0.6rem] max-md:tracking-[0.12em]">{s.designation}</p>
              {s.organization && <p className="mt-0.5 text-sm font-medium text-burgundy max-md:text-[11px]">{s.organization}</p>}
              {s.bio && <p className={cn("mx-auto max-w-[260px] text-ink-soft", stageEnabled ? "mt-1.5 text-xs leading-snug max-md:mt-0.5 max-md:line-clamp-2 max-md:text-[10.5px]" : "mt-3 text-sm leading-relaxed")}>{s.bio}</p>}
              {s.link && (
                <a
                  href={s.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.name} on LinkedIn`}
                  className="mt-4 inline-grid h-10 w-10 place-items-center rounded-full border-2 border-gold-deep/60 text-maroon transition hover:border-maroon hover:bg-maroon hover:text-gold max-md:mt-1.5 max-md:h-7 max-md:w-7"
                >
                  <LinkedinIcon width={14} height={14} />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
