"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ExternalLink } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { artwork } from "@/data/artwork";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { about } from "@/data/about";
import { registration } from "@/data/event";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Sparkle } from "@/components/illustrations/Ornaments";
import { ArtImage } from "@/components/ui/ArtImage";
import { MascotArt } from "@/components/illustrations/MascotArt";
import { CinematicSection } from "@/components/animation/CinematicSection";
import { ParallaxBackground } from "@/components/animation/ParallaxBackground";

export function About() {
  const root = useRef<HTMLElement>(null);
  const mascotCardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const { stageEnabled } = useSceneState();

  const onMascotMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = mascotCardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    gsap.to(el, {
      rotateY: nx * 14,
      rotateX: -ny * 10,
      transformPerspective: 800,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const onMascotLeave = () => {
    setHovered(false);
    if (!mascotCardRef.current) return;
    gsap.to(mascotCardRef.current, {
      rotateY: 0,
      rotateX: 0,
      scale: 1,
      y: 0,
      duration: 0.55,
      ease: "elastic.out(1, 0.55)",
      overwrite: "auto",
    });
  };

  const onMascotEnter = () => {
    setHovered(true);
    setPulseCount((c) => c + 1);
    if (!mascotCardRef.current) return;
    gsap.to(mascotCardRef.current, {
      scale: 1.05,
      y: -8,
      duration: 0.45,
      ease: "back.out(1.8)",
      overwrite: "auto",
    });
  };

  const onMascotClick = () => {
    setPulseCount((c) => c + 1);
    if (!mascotCardRef.current) return;
    gsap.fromTo(
      mascotCardRef.current,
      { scale: 0.94, y: 4 },
      { scale: hovered ? 1.06 : 1, y: hovered ? -10 : 0, duration: 0.5, ease: "elastic.out(1.1, 0.45)" },
    );
  };

  useSectionScroll(root, ({ isDesktop, root: el }) => {
    // The palace doors open: the parchment panel widens out of the maroon band
    gsap.fromTo(
      ".about-panel",
      { clipPath: isDesktop ? "inset(0% 9% 0% 9% round 260px 260px 0px 0px)" : "inset(0% 4% 0% 4% round 120px 120px 0px 0px)" },
      {
        clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)",
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 85%", end: "top 5%", scrub: 0.6 },
      },
    );
    gsap.from(".about-panel", { y: 80, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 20%", scrub: 0.6 } });
    gsap.to(".about-mandala", { rotate: 120, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });

    const shEl = el.querySelector(".sh");
    if (shEl) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: shEl, start: "top 92%", toggleActions: "play none none reverse" } });
      tl.from(shEl.querySelectorAll(".sh-eyebrow"), { opacity: 0, y: 20, duration: 0.6 })
        .from(el.querySelectorAll(".sh-sub"), { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
      drawStrokes(el.querySelector(".sh-divider")!, shEl, "top 92%");
    }

    // Framed window: image reveal mask synced forward & backward
    gsap.fromTo(
      ".about-window-inner",
      { clipPath: "inset(100% 0% 0% 0%)", filter: "blur(6px)" },
      { clipPath: "inset(0% 0% 0% 0%)", filter: "blur(0px)", duration: 1.2, ease: "power3.inOut", scrollTrigger: { trigger: ".about-window", start: "top 82%", toggleActions: "play none none reverse" } },
    );
    gsap.from(".about-window-art > *", { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, delay: 0.4, scrollTrigger: { trigger: ".about-window", start: "top 82%", toggleActions: "play none none reverse" } });
    gsap.to(".about-window-art", { y: -30, ease: "none", scrollTrigger: { trigger: ".about-window", start: "top bottom", end: "bottom top", scrub: true } });

    gsap.from(".about-block", { opacity: 0, y: 36, filter: "blur(4px)", stagger: 0.12, duration: 0.85, delay: 0.25, scrollTrigger: { trigger: ".about-blocks", start: "top 84%", toggleActions: "play none none reverse" } });
    gsap.from(".about-stat", { opacity: 0, scale: 0.65, stagger: 0.1, duration: 0.75, ease: "back.out(2)", scrollTrigger: { trigger: ".about-stats", start: "top 90%", toggleActions: "play none none reverse" } });
    gsap.to(".about-float", { y: -60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
  });

  return (
    <section
      id="about"
      ref={root}
      aria-labelledby="about-title"
      className={cn(
        "relative isolate overflow-clip",
        stageEnabled ? "flex h-full flex-col justify-start" : "pt-16 sm:pt-24",
      )}
    >
      <div
        className={cn(
          "about-banner-wrap relative shrink-0 overflow-hidden",
          stageEnabled ? "pt-[calc(var(--nav-h)+4px)] pb-5 max-md:pb-2.5" : "mb-10 sm:mb-14 pb-6",
        )}
      >
        <div
          aria-hidden="true"
          className="bg-maroon-silk pointer-events-none absolute inset-0 -z-20 [mask-image:linear-gradient(to_bottom,#000_68%,transparent)]"
        />
        <p className="about-banner mx-auto max-w-2xl px-4 text-center font-accent text-xs font-bold tracking-[0.5em] text-gold/90 max-md:tracking-[0.16em]">
          ✦ ENTER THE COURT OF INNOVATION ✦
        </p>
      </div>

      <div
        aria-hidden="true"
        className="about-desert pointer-events-none absolute inset-x-0 -bottom-[2%] -z-10 h-[40%] md:h-[44%]"
      >
        <Image
          src={artwork.desert.src}
          alt=""
          fill
          sizes="100vw"
          draggable={false}
          className="select-none object-cover object-[50%_0%]"
        />
      </div>

      <div className={cn("about-panel bg-parchment relative", stageEnabled && "flex min-h-0 flex-1 items-start overflow-hidden md:items-center-safe")}>
        <div className="pattern-jaali pointer-events-none absolute inset-x-0 top-0 h-40 opacity-40 [mask-image:linear-gradient(#000,transparent)]" />
        {/* Royal camel on the dune floor; sized to stay below the story text, and left out on short screens */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <div data-scene-side={stageEnabled ? "right" : undefined} className="about-camel absolute bottom-[3%] right-[max(4.5rem,calc((100vw-80rem)/2-3rem))] hidden w-[min(10vw,16svh)] opacity-90 xl:[@media(min-height:801px)]:block">
            <ArtImage name="royalCamel" sizes="230px" className="w-full drop-shadow-[0_16px_22px_rgba(87,5,11,0.24)]" />
          </div>
        </div>
        <ParallaxBackground yFrom={20} yTo={-75} desktopOnly className="pointer-events-none absolute -left-14 top-[26%] hidden w-44 -rotate-6 opacity-90 lg:block xl:w-52">
          <div data-scene-side={stageEnabled ? "left" : undefined}>
            <ArtImage name="lotusSpray" sizes="200px" className="w-full" />
          </div>
        </ParallaxBackground>
        <ParallaxBackground yFrom={30} yTo={-65} desktopOnly className="pointer-events-none absolute -right-12 bottom-[8%] hidden w-40 opacity-90 lg:block xl:hidden">
          <div data-scene-side={stageEnabled ? "right" : undefined}>
            <ArtImage name="lotusVine" sizes="200px" className="w-full" />
          </div>
        </ParallaxBackground>

        <div data-flow-track={stageEnabled ? "about" : undefined} className="w-full">
        <CinematicSection
          className={cn(
            "mx-auto grid max-w-7xl px-5 sm:px-8",
            stageEnabled
              ? "items-center gap-3 py-2 max-md:gap-2.5 max-md:pb-12 md:grid-cols-[0.82fr_1.18fr] lg:gap-10 lg:py-4"
              : "gap-14 pb-24 pt-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:pt-28",
          )}
        >
          {/* Left: Interactive mascot holding IEDC ASIET logo + cursor-tracking eyes + hover variety effects */}
          <div
            data-scene-side={stageEnabled ? "left" : undefined}
            className={cn(
              "flex flex-col items-center",
              !stageEnabled && "lg:sticky lg:top-12 lg:self-start",
            )}
          >
            <div
              onMouseEnter={onMascotEnter}
              onMouseMove={onMascotMove}
              onMouseLeave={onMascotLeave}
              onClick={onMascotClick}
              role="button"
              tabIndex={0}
              aria-label="Interactive IEDC mascot holding the IEDC ASIET logo"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onMascotClick();
                }
              }}
              className={cn(
                "about-window pointer-events-auto group/mascot relative flex cursor-pointer flex-col items-center select-none focus-visible:outline-none",
                stageEnabled ? "w-[min(42vw,165px)] sm:w-[220px] md:w-[270px] xl:w-[310px]" : "w-[min(70vw,340px)]",
              )}
            >
              {/* Soft golden aureole radial glow expanding warmly on hover */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute left-1/2 top-[48%] -z-10 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ease-out",
                  hovered
                    ? "scale-110 bg-[radial-gradient(circle,rgba(255,232,125,0.68)_0%,rgba(249,185,0,0.28)_48%,transparent_72%)] blur-md"
                    : "scale-90 bg-[radial-gradient(circle,rgba(251,235,208,0.5)_0%,rgba(249,185,0,0.12)_50%,transparent_70%)]",
                )}
              />

              {/* Playful sparkles twinkling around the mascot and lightbulb on hover */}
              {[
                { cls: "left-[10%] top-[14%] h-4 w-4", d: "0ms" },
                { cls: "right-[8%] top-[24%] h-5 w-5", d: "90ms" },
                { cls: "left-[4%] bottom-[26%] h-3.5 w-3.5", d: "160ms" },
                { cls: "right-[6%] bottom-[22%] h-4 w-4", d: "220ms" },
              ].map((s, idx) => (
                <Sparkle
                  key={`${idx}-${pulseCount % 2}`}
                  style={{ transitionDelay: s.d }}
                  className={cn(
                    "pointer-events-none absolute z-20 text-gold drop-shadow-[0_0_8px_rgba(249,185,0,0.8)] transition-all duration-500 ease-out",
                    s.cls,
                    hovered ? "scale-110 rotate-45 opacity-100" : "scale-0 rotate-0 opacity-0",
                  )}
                />
              ))}

              {/* Mascot with cursor-tracking eyes & interactive 3D tilt/lift */}
              <div ref={mascotCardRef} className="relative w-full will-change-transform">
                <MascotArt
                  pose="mascotWithLogo"
                  priority
                  sizes="(min-width: 1280px) 310px, (min-width: 768px) 270px, 220px"
                  className="mascot-idle w-full"
                  imgClassName={cn(
                    "transition-[filter] duration-500",
                    hovered
                      ? "drop-shadow-[0_22px_28px_rgba(87,5,11,0.34)] saturate-[1.08]"
                      : "drop-shadow-[0_14px_20px_rgba(87,5,11,0.22)]",
                  )}
                />
              </div>

              {/* Dynamic ground shadow reacting to levitation lift */}
              <div
                aria-hidden="true"
                className={cn(
                  "-mt-3 h-3 rounded-[50%] bg-[radial-gradient(closest-side,rgba(87,5,11,0.32),transparent)] transition-all duration-500 ease-out",
                  hovered ? "w-[44%] opacity-50 scale-90" : "w-[58%] opacity-80 scale-100",
                )}
              />
            </div>

            <dl className={cn("about-stats grid w-full grid-cols-2 gap-2", stageEnabled ? "mt-3 max-w-[220px]" : "mt-14 max-w-[440px] gap-3")}>
              {about.stats.map((s) => (
                <div key={s.label} className={cn("about-stat flex flex-col items-center rounded-2xl border border-gold-deep/50 bg-cream/70", stageEnabled ? "py-2" : "py-4")}>
                  <dt className="order-2 font-accent text-xs font-bold tracking-[0.06em] text-ink-soft uppercase">{s.label}</dt>
                  <dd className={cn("order-1 font-display text-maroon", stageEnabled ? "text-xl sm:text-2xl" : "text-4xl")}>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: story */}
          <div
            data-scene-side={stageEnabled ? "right" : undefined}
            className="about-copy-col relative rounded-2xl border border-gold-deep/50 bg-cream/95 p-4 shadow-[0_16px_40px_-28px_rgba(87,5,11,0.55)] sm:p-6"
          >
            <SectionHeading
              id="about-title"
              eyebrow={about.eyebrow}
              title={about.heading}
              titleInBeat={stageEnabled}
              align="left"
              className="[&_.sh-title]:lg:text-[clamp(1.75rem,3.1vw,2.65rem)] [&_.sh-title]:max-md:text-[1.65rem]"
            />

            <p className={cn("sh-sub max-w-2xl font-sans text-[15px] leading-[1.75] text-ink-soft sm:text-[17px]", stageEnabled ? "mt-1.5" : "mt-1")}>
              {about.intro}
            </p>

            <div className={cn("about-blocks", stageEnabled ? "mt-4 space-y-4" : "mt-8 space-y-6")}>
              <div className="about-block about-purpose border-l-4 border-gold-deep pl-4">
                <h3 className={cn("font-accent font-bold tracking-[0.01em] text-burgundy", stageEnabled ? "text-xl sm:text-2xl" : "text-[26px] sm:text-[30px]")}>Purpose of the Bootcamp</h3>
                {about.story.map((p) => (
                  <p key={p} className="mt-2 font-sans text-[15px] leading-relaxed text-ink-soft sm:text-base">{p}</p>
                ))}
              </div>
              <div className="about-cta pt-1">
                <ButtonLink
                  href={registration.externalUrl || "#register"}
                  {...(registration.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  variant="royal"
                >
                  {registration.externalUrl ? "Register Now" : "Opening Soon"}{" "}
                  {registration.externalUrl ? (
                    <ExternalLink size={16} aria-hidden="true" />
                  ) : (
                    <ArrowRight size={16} aria-hidden="true" />
                  )}
                </ButtonLink>
              </div>
            </div>
          </div>
        </CinematicSection>
        </div>
      </div>
    </section>
  );
}
