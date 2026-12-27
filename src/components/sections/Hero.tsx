"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useIntroDone, useIntroRevealed } from "@/hooks/useIntro";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { RoyalElephant } from "@/components/illustrations/RoyalElephant";
import { ArtImage } from "@/components/ui/ArtImage";
import { MascotArt } from "@/components/illustrations/MascotArt";
import Image from "next/image";
import { artwork } from "@/data/artwork";
import { ScallopBand, Sparkle } from "@/components/illustrations/Ornaments";
import { HangingLamp } from "@/components/illustrations/HangingLamp";
import { TitleLogo } from "@/components/ui/TitleLogo";
import { Countdown } from "@/components/ui/Countdown";
import { ButtonLink } from "@/components/ui/Button";
import { eventInfo, registration } from "@/data/event";
import { inkReveal } from "@/lib/animations";
import { WindGusts } from "@/components/animation/WindGusts";

/* flower bed: centre (% of width), width, how far it sinks below the edge (%), tilt, mirror; small blooms in the middle keep the buttons clear */
type Bloom = { n: "lotusBloom" | "marigolds" | "lotusSpray" | "lotusVine"; l: number; w: string; sink: number; r?: number; flip?: boolean; cls?: string };
const bed: Bloom[] = [
  { n: "lotusVine", l: 9, w: "min(10vw,160px)", sink: 38, r: -8, cls: "hidden md:block" },
  { n: "lotusBloom", l: 17, w: "min(11vw,170px)", sink: 18, cls: "hidden md:block" },
  { n: "marigolds", l: 25, w: "min(8vw,125px)", sink: 46, r: 6, cls: "hidden md:block" },
  { n: "lotusSpray", l: 32, w: "min(8.5vw,135px)", sink: 50, r: -5, flip: true, cls: "hidden md:block" },
  { n: "lotusBloom", l: 39, w: "min(7.5vw,120px)", sink: 34, cls: "hidden md:block" },
  { n: "marigolds", l: 45.5, w: "min(6.5vw,100px)", sink: 62, r: -6, cls: "hidden md:block" },
  { n: "lotusBloom", l: 51.5, w: "min(7vw,110px)", sink: 38, flip: true, cls: "hidden md:block" },
  { n: "lotusVine", l: 57.5, w: "min(6.5vw,100px)", sink: 62, r: 6, flip: true, cls: "hidden md:block" },
  { n: "marigolds", l: 63.5, w: "min(7.5vw,120px)", sink: 50, r: -4, cls: "hidden md:block" },
  { n: "lotusBloom", l: 76, w: "min(9vw,140px)", sink: 26, cls: "hidden md:block" },
  { n: "lotusSpray", l: 83, w: "min(9vw,145px)", sink: 44, r: 6, cls: "hidden md:block" },
  { n: "lotusBloom", l: 90.5, w: "min(10vw,160px)", sink: 20, flip: true, cls: "hidden md:block" },
  // phones: a low row of small blooms
  { n: "marigolds", l: 22, w: "16vw", sink: 52, r: 6, cls: "md:hidden" },
  { n: "lotusBloom", l: 40, w: "15vw", sink: 40, cls: "md:hidden" },
  { n: "lotusBloom", l: 61, w: "15vw", sink: 40, flip: true, cls: "md:hidden" },
  { n: "marigolds", l: 79, w: "16vw", sink: 52, r: -6, flip: true, cls: "md:hidden" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const revealed = useIntroRevealed();
  const done = useIntroDone();

  /* Entrance — plays as the camera emerges from the O (or immediately if the intro was skipped) */
  useGSAP(
    () => {
      if (!revealed) return;
      const reduced = prefersReducedMotion();
      if (reduced) {
        gsap.to(".hero-anim", { opacity: 1, duration: 0.6, stagger: 0.02 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      inkReveal(tl, root.current?.querySelector("#hero-title .title-logo"), 0.15, 1.6);
      tl.fromTo(".hero-palace", { y: 60, scale: 0.94 }, { y: 0, scale: 1, duration: 1.8 }, 0)
        .fromTo(".title-shine", { opacity: 1, backgroundPosition: "130% 0" }, { backgroundPosition: "-30% 0", duration: 1.1, ease: "power2.inOut" }, 1.75)
        .set(".title-shine", { opacity: 0 }, 2.85)
        .fromTo(".hero-sparkle", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.08, ease: "back.out(3)" }, 1.6)
        .fromTo(".hero-elephant", { opacity: 0, x: -160 }, { opacity: 1, x: 0, duration: 1.8, ease: "power2.out" }, 0.2)
        .fromTo(".hero-pavilion", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.4 }, 0.3)
        .fromTo(".hero-lantern", { opacity: 0, y: -160 }, { opacity: 1, y: 0, duration: 1.6, stagger: 0.12, ease: "elastic.out(1, 0.6)" }, 0.5)
        .fromTo(".hero-flora", { opacity: 0, y: 90 }, { opacity: 1, y: 0, duration: 1.3, stagger: 0.1 }, 0.4)
        .fromTo(".hero-cloud-l", { opacity: 0, x: -120 }, { opacity: 1, x: 0, duration: 2, ease: "power2.out" }, 0.4)
        .fromTo(".hero-cloud-r", { opacity: 0, x: 120 }, { opacity: 1, x: 0, duration: 2, ease: "power2.out" }, 0.5)
        .fromTo(".hero-info", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9 }, 1.1)
        .fromTo(".hero-ensemble", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.3 }, 0.6)
        .fromTo(".hero-peek", { opacity: 0, yPercent: 55, rotate: -4 }, { opacity: 1, yPercent: 0, rotate: 0, duration: 0.9, ease: "back.out(2.2)" }, 1.75);
    },
    { scope: root, dependencies: [revealed] },
  );

  /* Scroll parallax — layered depth as the hero hands over to About (disabled in fixed SceneStage) */
  useGSAP(
    () => {
      if (!done || prefersReducedMotion() || root.current?.closest("[data-scene-layer]")) return;
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const desktop = ctx.conditions?.desktop;
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 };
        const tl = gsap.timeline({ scrollTrigger: st, defaults: { ease: "none" } });
        tl.to(".hero-sky", { yPercent: 18 }, 0)
          .to(".hero-hills", { y: desktop ? 120 : 60 }, 0)
          .to(".hero-palace-wrap", { y: desktop ? 90 : 40 }, 0)
          .to(".hero-copy-wrap", { y: desktop ? -120 : -60, opacity: 0.15 }, 0)
          .to(".hero-elephant-wrap", { y: desktop ? 30 : 10, x: desktop ? -60 : 0 }, 0)
          .to(".hero-pavilion-wrap", { y: 60 }, 0)
          .to(".hero-fore", { y: desktop ? -110 : -50 }, 0)
          .to(".hero-lantern-wrap", { y: -80 }, 0)
          .to(".hero-wave", { scaleY: 1.8 }, 0);
      }, root.current!);
      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: root, dependencies: [done] },
  );

  return (
    <section
      id="home"
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-dvh flex-col overflow-hidden"
    >
      {/* Sky */}
      <div className="hero-sky bg-parchment absolute inset-0 -z-30 h-[120%] -translate-y-[10%]" aria-hidden="true">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(251,235,208,0)_0%,rgba(251,215,160,.55)_55%,rgba(244,170,90,.55)_80%,rgba(213,139,19,.4)_100%)]" />
        <div className="pattern-jaali absolute inset-x-0 top-0 h-1/2 opacity-30 [mask-image:linear-gradient(#000,transparent)]" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
        {/* desert dunes: the ground everything stands on */}
        <div className="hero-hills absolute inset-x-0 -bottom-[2%] h-[40%] md:h-[44%]">
          <Image
            src={artwork.desert.src}
            alt=""
            fill
            priority
            sizes="100vw"
            draggable={false}
            className="select-none object-cover object-[50%_0%]"
          />
        </div>
      </div>

      {/* Intermittent desert wind & dust drifting over the sky and dunes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[15] overflow-hidden">
        <WindGusts />
      </div>

      {/* Palace (right) */}
      <div aria-hidden="true" className="hero-palace-wrap pointer-events-none absolute -right-[40%] bottom-[9%] -z-10 w-[125vw] sm:-right-[14%] sm:w-[min(88vw,115svh)] lg:-right-[7%] lg:bottom-[11%] lg:w-[min(66vw,1080px)]">
        <ArtImage
          name="palace"
          priority
          fetchPriority="high"
          sizes="(min-width: 1024px) 66vw, (min-width: 640px) 88vw, 125vw"
          className="hero-palace w-full"
          imgClassName="drop-shadow-[0_20px_30px_rgba(87,5,11,0.3)]"
        />
      </div>

      {/* Pavilion + elephant (left) */}
      <div aria-hidden="true" className="hero-pavilion-wrap pointer-events-none absolute bottom-[17%] left-[0.5%] -z-10 hidden w-[min(23vw,400px)] xl:block">
        <ArtImage
          name="chhatri"
          sizes="380px"
          className="hero-pavilion hero-anim w-full"
          imgClassName="drop-shadow-[0_16px_20px_rgba(87,5,11,0.25)]"
        />
      </div>
      <div aria-hidden="true" className="hero-elephant-wrap pointer-events-none absolute -left-[3%] bottom-[6%] z-0 w-[56vw] sm:left-[3%] sm:w-[min(42vw,46svh)] lg:left-[4%] lg:w-[25vw] xl:left-[7%] xl:w-[min(30vw,500px)]">
        <div className="hero-elephant hero-anim">
          <RoyalElephant
            pose="walking"
            priority
            className="elephant-idle w-full"
            imgClassName="drop-shadow-[0_18px_22px_rgba(87,5,11,0.35)]"
          />
        </div>
      </div>

      {/* Lanterns */}
      <div aria-hidden="true" className="hero-lantern-wrap pointer-events-none absolute inset-x-0 top-0 z-30 md:z-10">
        {[
          { pos: { left: "2%" }, w: 66, c: 70, d: "0s", cls: "" },
          { pos: { left: "10.5%" }, w: 52, c: 120, d: "1.2s", cls: "hidden sm:block" },
          { pos: { right: "10.5%" }, w: 52, c: 110, d: "0.6s", cls: "hidden sm:block" },
          { pos: { right: "2%" }, w: 66, c: 60, d: "1.8s", cls: "" },
        ].map((p, i) => (
          <div key={i} className={`hero-lantern hero-anim absolute top-0 max-sm:!w-10 max-sm:-translate-y-6 ${p.cls}`} style={{ ...p.pos, width: p.w }}>
            <HangingLamp chain={p.c} delay={p.d} className="w-full" />
          </div>
        ))}
      </div>

      {/* Title centerpiece (lowered to balance the open space, with larger peeking mascot) */}
      <div className="hero-copy-wrap relative z-20 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-[10vh] pt-[calc(var(--nav-h)+14vh)] text-center sm:pb-[16vh] sm:pt-[calc(var(--nav-h)+8vh)] lg:pb-[12vh] lg:pt-[calc(var(--nav-h)+16vh)]">
        <div className="pointer-events-none absolute left-1/2 top-[52%] -z-10 h-[120%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(251,235,208,.92)_0%,rgba(251,235,208,.65)_40%,transparent_70%)]" />
        <h1 id="hero-title" className="relative w-[min(84vw,430px)] sm:w-[min(66vw,540px,62svh)] lg:w-[min(42vw,540px,72svh)]">
          <TitleLogo priority partClassName="hero-anim" className="w-full drop-shadow-[0_18px_24px_rgba(87,5,11,0.28)]" />
          {/* mascot peeking over the title: positioned so his fingers grip directly onto the top edge of E & D */}
          <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-[31.5%] block w-[35%] translate-y-[37%] [clip-path:inset(-60%_-40%_0_-40%)]">
            <span className="hero-peek hero-anim block origin-bottom">
              <MascotArt
                pose="mascotPeeking"
                priority
                sizes="(min-width: 768px) 252px, 36vw"
                className="mascot-peek-idle w-full"
                imgClassName="drop-shadow-[0_6px_6px_rgba(87,5,11,0.25)]"
              />
            </span>
          </span>
          {[
            { l: "-3%", t: "18%", s: 20 },
            { l: "97%", t: "12%", s: 24 },
            { l: "8%", t: "88%", s: 16 },
            { l: "90%", t: "84%", s: 20 },
          ].map((p) => (
            <Sparkle
              key={p.l}
              className="hero-sparkle hero-anim animate-twinkle pointer-events-none absolute"
              style={{ left: p.l, top: p.t, width: p.s, height: p.s, filter: "drop-shadow(0 0 6px #F9B900)" }}
            />
          ))}
          {/* swirling clouds drifting on both sides of the title (behind it) */}
          <span aria-hidden="true" className="hero-cloud-l hero-anim pointer-events-none absolute right-[76%] top-[12%] -z-10 hidden w-[56%] md:block">
            <ArtImage name="cloud1" sizes="380px" className="cloud-drift w-full" />
          </span>
          <span aria-hidden="true" className="hero-cloud-r hero-anim pointer-events-none absolute left-[76%] top-[26%] -z-10 hidden w-[52%] md:block">
            <ArtImage name="cloud1" sizes="360px" className="cloud-drift cloud-drift-alt w-full -scale-x-100" />
          </span>
        </h1>

        {/* The essentials: when, where, who, and the way in */}
        <div className="hero-info hero-anim mt-3 flex flex-col items-center gap-2 lg:mt-[min(1rem,1.5svh)]">
          <p className="font-heading text-lg leading-tight text-maroon sm:text-2xl">
            {eventInfo.dateLabel} <span aria-hidden="true">·</span> {eventInfo.venueLabel}
          </p>
          <p className="text-sm font-medium text-burgundy sm:text-base">{eventInfo.audience}</p>
          <Countdown />
          <ButtonLink
            href={registration.externalUrl || "#register"}
            {...(registration.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mt-1"
          >
            {registration.externalUrl ? "Register Now" : "Opening Soon"}
          </ButtonLink>
        </div>
      </div>

      {/* spacer keeps illustrations clear on small screens */}
      <div className="min-h-[120px] shrink-0 sm:min-h-[16svh] lg:min-h-[40px]" aria-hidden="true" />

      {/* the court instruments resting on the sand: bottom centre on phones, in front of the palace on larger screens */}
      <div aria-hidden="true" className="hero-ensemble-wrap pointer-events-none absolute bottom-[3%] left-[54%] z-10 w-[32vw] sm:left-[58%] sm:w-[min(24vw,26svh)] lg:left-[70%] lg:w-[min(16vw,240px)]">
        <ArtImage name="ensemble" sizes="(min-width: 768px) 240px, 32vw" className="hero-ensemble hero-anim w-full" imgClassName="drop-shadow-[0_16px_18px_rgba(87,5,11,0.3)]" />
      </div>

      {/* flower bed along the bottom edge, sunk into the wave so it reads as one continuous border */}
      <div aria-hidden="true" className="hero-bed pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-0">
        {bed.map((f, i) => (
          <div
            key={i}
            className={`absolute bottom-0 ${f.cls ?? ""}`}
            style={{ left: `${f.l}%`, width: f.w, transform: `translate(-50%, ${f.sink}%) rotate(${f.r ?? 0}deg)${f.flip ? " scaleX(-1)" : ""}` }}
          >
            <ArtImage name={f.n} sizes="200px" className="hero-flora hero-anim w-full" />
          </div>
        ))}
      </div>

      {/* Foreground flora */}
      <div aria-hidden="true" className="hero-fore pointer-events-none absolute inset-x-0 bottom-[3%] z-20">
        {/* floral corner flourishes framing the left and right edges */}
        <ArtImage name="flowerCorner" sizes="(min-width: 768px) 300px, 34vw" className="hero-flora hero-anim absolute bottom-[-18px] left-0 w-[34vw] sm:w-[26vw] md:w-[min(19vw,300px)]" />
        <ArtImage name="flowerCorner" sizes="(min-width: 768px) 300px, 34vw" className="hero-flora hero-anim absolute bottom-[-18px] right-0 w-[34vw] -scale-x-100 sm:w-[26vw] md:w-[min(19vw,300px)]" />
      </div>

      {/* Maroon ornamental wave — becomes the top boundary of About */}
      <div aria-hidden="true" className="hero-wave absolute inset-x-0 -bottom-px z-30 h-10 origin-bottom sm:h-14">
        <ScallopBand className="h-full w-full" />
      </div>
    </section>
  );
}
