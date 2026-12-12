"use client";

import { useRef } from "react";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";
import { LottieAccent } from "@/components/animation/LottieAccent";
import { ParallaxBackground } from "@/components/animation/ParallaxBackground";
import { otherSponsors, titleSponsor, type Sponsor } from "@/data/sponsors";
import { cn, initials } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { ArtImage } from "@/components/ui/ArtImage";

/** Royal crest stand-in rendered when a sponsor's `logo` path is not set yet. */
function SponsorCrest({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <div
      className={
        large
          ? "relative mx-auto flex h-28 w-64 items-center justify-center rounded-2xl border border-gold-deep/45 bg-[linear-gradient(180deg,#FFF8EC_0%,#F8E5BF_100%)] px-6 shadow-[inset_0_0_0_3px_rgba(249,185,0,0.18)]"
          : "relative mx-auto flex h-16 w-full items-center justify-center rounded-xl border border-gold-deep/35 bg-[linear-gradient(180deg,#FFF8EC_0%,#F8E5BF_100%)] px-4"
      }
    >
      <div className="pattern-jaali pointer-events-none absolute inset-0 rounded-[inherit] opacity-30" aria-hidden="true" />
      <svg
        viewBox="0 0 64 64"
        className={large ? "relative mr-3 h-12 w-12 shrink-0" : "relative mr-2.5 h-8 w-8 shrink-0"}
        aria-hidden="true"
      >
        <path
          d="M32 6 L54 18 V36 C54 48 44 56 32 60 C20 56 10 48 10 36 V18 Z"
          fill="#800D12"
          stroke="#D58B13"
          strokeWidth="2.5"
        />
        <path
          d="M32 14 L46 22 V35 C46 43 39 49 32 52 C25 49 18 43 18 35 V22 Z"
          fill="none"
          stroke="#F9B900"
          strokeWidth="1.4"
          strokeOpacity="0.85"
        />
        <path
          d="M32 22 C28 28 28 34 32 40 C36 34 36 28 32 22 Z"
          fill="#F9B900"
        />
      </svg>
      <span className={large ? "relative font-display text-2xl tracking-wide text-maroon" : "relative font-display text-lg tracking-wide text-maroon"}>
        {initials(name)}
      </span>
    </div>
  );
}

function SponsorTile({ sponsor }: { sponsor: Sponsor }) {
  const inner = (
    <>
      <div className="w-full">
        {sponsor.logo ? (
          <div className="relative mx-auto h-16 w-40">
            <Image src={sponsor.logo} alt={sponsor.name} fill sizes="160px" className="object-contain" loading="lazy" />
          </div>
        ) : (
          <SponsorCrest name={sponsor.name} />
        )}
      </div>
      <p className="mt-3.5 font-heading text-lg leading-tight text-maroon">{sponsor.name}</p>
      <p className="mt-1 font-accent text-[0.65rem] font-bold tracking-[0.22em] text-terracotta uppercase">{sponsor.tier}</p>
    </>
  );

  const cardCls =
    "sponsor-tile flex w-44 shrink-0 flex-col items-center rounded-2xl border-2 border-gold-deep/45 bg-cream/90 px-3.5 py-3.5 text-center shadow-[0_16px_36px_-26px_rgba(87,5,11,.75)] transition duration-300 hover:-translate-y-1 hover:border-gold-deep sm:w-64 sm:px-5 sm:py-5";

  if (sponsor.url) {
    return (
      <a href={sponsor.url} target="_blank" rel="noopener noreferrer" className={cardCls}>
        {inner}
      </a>
    );
  }
  return <div className={cardCls}>{inner}</div>;
}

export function Sponsors() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");

    gsap.from(".sponsor-title-card", {
      opacity: 0,
      y: 44,
      scale: 0.95,
      filter: "blur(5px)",
      duration: 0.95,
      delay: 0.22,
      ease: "power3.out",
      scrollTrigger: { trigger: ".sponsor-title-card", start: "top 86%", toggleActions: "play none none reverse" },
    });
    gsap.from(".sponsor-marquee-wrap", {
      opacity: 0,
      y: 32,
      duration: 0.9,
      delay: 0.18,
      ease: "power3.out",
      scrollTrigger: { trigger: ".sponsor-marquee-wrap", start: "top 90%", toggleActions: "play none none reverse" },
    });
  });

  return (
    <section
      id="sponsors"
      ref={root}
      aria-labelledby="sponsors-title"
      className={cn(
        "bg-cream-paper relative isolate overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center pb-6 pt-[var(--nav-h)]" : "py-24 sm:py-32",
      )}
    >
      <div data-scene-side={stageEnabled ? "left" : undefined} aria-hidden="true" className="sponsors-jharokha-l pointer-events-none absolute left-[2%] top-[22%] hidden w-[min(15vw,210px)] opacity-85 lg:block">
        <ArtImage name="jharokhaBalcony" sizes="210px" className="w-full drop-shadow-[0_18px_24px_rgba(87,5,11,0.22)]" />
      </div>
      <div data-scene-side={stageEnabled ? "right" : undefined} aria-hidden="true" className="sponsors-jharokha-r pointer-events-none absolute right-[2%] top-[22%] hidden w-[min(15vw,210px)] opacity-85 lg:block">
        <ArtImage name="jharokhaBalcony" sizes="210px" className="w-full -scale-x-100 drop-shadow-[0_18px_24px_rgba(87,5,11,0.22)]" />
      </div>
      <ParallaxBackground yFrom={20} yTo={-75} desktopOnly className="pointer-events-none absolute -left-16 top-20 hidden w-40 -rotate-6 opacity-80 lg:block xl:w-48">
        <div data-scene-side={stageEnabled ? "left" : undefined}>
          <ArtImage name="lotusSpray" sizes="200px" className="w-full" />
        </div>
      </ParallaxBackground>
      <ParallaxBackground yFrom={30} yTo={-70} desktopOnly className="pointer-events-none absolute -right-14 bottom-16 hidden w-40 opacity-80 lg:block xl:w-48">
        <div data-scene-side={stageEnabled ? "right" : undefined}>
          <ArtImage name="lotusVine" sizes="200px" className="w-full" />
        </div>
      </ParallaxBackground>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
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
          <div data-scene-side={stageEnabled ? "right" : undefined}>
            <AnimatedCharacter
              poses={["mascotBuilder", "mascotThumbsUp"]}
              withLottie
              lift={false}
              xFrom={16}
              xTo={-10}
              yFrom={10}
              yTo={-10}
              className="absolute right-0 top-10 z-10 hidden w-24 lg:block xl:w-28"
            />
          </div>
          <SectionHeading
            id="sponsors-title"
            eyebrow="Royal Patrons"
            title="Sponsors & Partners"
            titleInBeat={stageEnabled}
            className={cn("z-10", stageEnabled && "[&_.sh-title]:max-md:text-[1.7rem] [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6 [&_.sh-title]:lg:text-[clamp(2rem,4vw,3.3rem)]")}
          />
        </div>
        <p className={cn("sh-sub mx-auto max-w-2xl text-center leading-relaxed text-ink-soft", stageEnabled ? "mt-1.5 text-sm sm:text-base max-md:mt-1 max-md:text-xs" : "mt-1 text-base sm:text-lg")}>
          The organisations and ecosystem partners empowering builders at IEDC Bootcamp. Sponsor details will be updated soon.
        </p>

        {/* Title Sponsor Showcase */}
        <div className={cn("sponsor-title-card gold-frame relative mx-auto max-w-3xl overflow-hidden rounded-3xl bg-cream/95 text-center", stageEnabled ? "mt-5 px-5 py-5 max-md:mt-3 max-md:px-4 max-md:py-4 sm:px-8 sm:py-6" : "mt-14 px-6 py-10 sm:px-12 sm:py-12")}>
          <LottieAccent className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 opacity-20" />
          <div
            aria-hidden="true"
            className="pattern-jaali pointer-events-none absolute inset-x-0 top-0 h-28 opacity-35 [mask-image:linear-gradient(#000,transparent)]"
          />
          <span className="relative inline-flex items-center gap-2.5 rounded-full border border-gold-deep/60 bg-gold/20 px-4 py-1 font-accent text-xs font-bold tracking-[0.3em] text-maroon uppercase max-md:px-3 max-md:py-0.5 max-md:text-[0.65rem]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-maroon" />
            {titleSponsor.tier}
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-maroon" />
          </span>

          <div className="relative mt-4 sm:mt-7">
            {titleSponsor.logo ? (
              <div className="relative mx-auto h-20 w-52 sm:h-28 sm:w-64">
                <Image
                  src={titleSponsor.logo}
                  alt={titleSponsor.name}
                  fill
                  sizes="256px"
                  className="object-contain"
                  loading="lazy"
                />
              </div>
            ) : (
              <SponsorCrest name={titleSponsor.name} large />
            )}
          </div>

          <h3 className="relative mt-3 font-heading text-xl text-maroon sm:mt-6 sm:text-3xl">{titleSponsor.name}</h3>
          {titleSponsor.tagline && (
            <p className="relative mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-ink-soft sm:mt-2.5 sm:text-base">
              {titleSponsor.tagline}
            </p>
          )}
          {titleSponsor.url && (
            <div className="relative mt-4 sm:mt-6">
              <ButtonLink href={titleSponsor.url} target="_blank" rel="noopener noreferrer" variant="royal">
                Visit Sponsor <ExternalLink size={15} aria-hidden="true" />
              </ButtonLink>
            </div>
          )}
        </div>
      </div>

      {/* Scrolling Other Sponsors Strip */}
      <div className={cn("sponsor-marquee-wrap relative z-10", stageEnabled ? "mt-3 sm:mt-5" : "mt-16")}>
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-4 px-5 sm:px-8">
          <span aria-hidden="true" className="h-px w-10 bg-gold-deep sm:w-20" />
          <h3 className="text-center font-accent text-[0.68rem] font-bold tracking-[0.26em] text-terracotta uppercase sm:text-sm sm:tracking-[0.3em]">
            Our Partners & Sponsors
          </h3>
          <span aria-hidden="true" className="h-px w-10 bg-gold-deep sm:w-20" />
        </div>

        <div
          role="region"
          aria-label="Scrolling sponsor logos"
          className="group relative mt-3 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] sm:mt-8 motion-reduce:[mask-image:none]"
        >
          <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused] motion-reduce:mx-auto motion-reduce:w-full motion-reduce:max-w-6xl motion-reduce:justify-center">
            <div className="flex shrink-0 gap-5 pr-5 sm:gap-6 sm:pr-6 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0">
              {otherSponsors.map((s) => (
                <SponsorTile key={s.name} sponsor={s} />
              ))}
            </div>
            <div className="flex shrink-0 gap-5 pr-5 sm:gap-6 sm:pr-6 motion-reduce:hidden" aria-hidden="true">
              {otherSponsors.map((s) => (
                <SponsorTile key={`dup-${s.name}`} sponsor={s} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
