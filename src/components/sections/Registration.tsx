"use client";

import { useRef } from "react";
import { Check, ExternalLink } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { registration } from "@/data/event";
import { cn } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/Button";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { Mandala, ScallopBand } from "@/components/illustrations/Ornaments";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";
import { LottieAccent } from "@/components/animation/LottieAccent";
import { ScrollTextReveal } from "@/components/animation/ScrollTextReveal";

const statusCopy = {
  open: { label: "Registrations Open", dot: "bg-emerald-400" },
  soon: { label: "Opening Soon", dot: "bg-gold" },
  closed: { label: "Registrations Closed", dot: "bg-red-400" },
} as const;

export function Registration() {
  const root = useRef<HTMLElement>(null);
  const status = statusCopy[registration.status];
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    // Gold borders emerge — the frame draws itself
    const frame = el.querySelectorAll<SVGGeometryElement>(".reg-frame [data-frame]");
    frame.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.to(frame, { strokeDashoffset: 0, duration: 1.9, ease: "power2.inOut", stagger: 0.15, scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none reverse" } });
    gsap.from(".reg-corner", { scale: 0, rotate: -90, opacity: 0, duration: 0.8, stagger: 0.1, ease: "back.out(2)", delay: 0.35, scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none reverse" } });
    gsap.from(".reg-reveal", { opacity: 0, y: 36, filter: "blur(4px)", stagger: 0.1, duration: 0.85, delay: 0.22, scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none reverse" } });
    gsap.to(".reg-mandala", { rotate: 90, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
  });

  const url = registration.externalUrl;

  return (
    <section
      id="register"
      ref={root}
      aria-labelledby="register-title"
      className={cn(
        "bg-maroon-silk relative isolate overflow-x-clip text-cream",
        stageEnabled ? "flex h-full flex-col justify-center pb-8 pt-[calc(var(--nav-h)+12px)]" : "py-28 sm:py-36",
      )}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-10 -scale-y-100 sm:h-14">
        <ScallopBand className="h-full w-full" fill="#FBEBD0" />
      </div>
      <Mandala className="reg-mandala pointer-events-none absolute -left-40 top-1/2 -z-10 h-[640px] w-[640px] -translate-y-1/2 opacity-20" color="#F9B900" />
      <Mandala className="reg-mandala pointer-events-none absolute -right-48 -top-20 -z-10 h-[520px] w-[520px] opacity-15" color="#F9B900" />

      <div className="relative mx-auto w-full max-w-5xl px-5 sm:px-8">
        <div className={cn("relative", stageEnabled ? "px-5 py-7 sm:px-10 sm:py-8" : "px-5 py-14 sm:px-14 sm:py-16")}>
          {/* ornamental gold frame */}
          <svg className="reg-frame pointer-events-none absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
            <rect data-frame x="0.5" y="0.5" width="99" height="99" rx="3" fill="none" stroke="#F9B900" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <rect data-frame x="2" y="2" width="96" height="96" rx="2.4" fill="none" stroke="#D58B13" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          {[
            "left-0 top-0 -translate-x-1/2 -translate-y-1/2",
            "right-0 top-0 translate-x-1/2 -translate-y-1/2",
            "left-0 bottom-0 -translate-x-1/2 translate-y-1/2",
            "right-0 bottom-0 translate-x-1/2 translate-y-1/2",
          ].map((pos) => (
            <span key={pos} aria-hidden="true" className={cn("reg-corner absolute grid h-10 w-10 place-items-center", pos)}>
              <span className="block h-6 w-6 rotate-45 border-2 border-gold bg-maroon shadow-[0_0_0_4px_#800D12]">
                <span className="m-auto mt-[5px] block h-2 w-2 bg-gold" />
              </span>
            </span>
          ))}

          <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
            <div data-scene-side={stageEnabled ? "left" : undefined} className={cn("relative mx-auto", !stageEnabled && "lg:sticky lg:top-16 lg:self-start")}>
              <LottieAccent className="pointer-events-none absolute -inset-6 -z-10 opacity-45" />
              <AnimatedCharacter
                poses={["mascotQuill", "mascotThumbsUp"]}
                lift={!stageEnabled}
                sizes="(min-width: 1024px) 260px, 160px"
                yFrom={26}
                yTo={-20}
                className={cn("mx-auto", stageEnabled ? "w-28 sm:w-36 lg:w-52" : "w-44 sm:w-52 lg:w-64 xl:w-72")}
              />
            </div>

            <div data-scene-side={stageEnabled ? "right" : undefined} className="text-center lg:text-left">
              <span className="reg-badge reg-reveal inline-flex items-center gap-2 rounded-full border border-gold/50 bg-burgundy/50 px-4 py-1.5 font-accent text-xs font-bold tracking-[0.2em] uppercase">
                <span className={cn("h-2 w-2 animate-pulse rounded-full", status.dot)} aria-hidden="true" />
                {status.label}
              </span>
              <h2
                id="register-title"
                aria-label="Claim Your Seat in the Royal Court"
                className="reg-reveal mt-6 font-heading text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] text-cream"
              >
                <ScrollTextReveal text="Claim Your Seat in the" />{" "}
                <span className="text-gold-gradient">
                  <ScrollTextReveal text="Royal Court" />
                </span>
              </h2>
              <OrnamentalDivider className="sh-divider reg-reveal mx-auto mt-4 lg:mx-0" light />
              <p className="reg-desc reg-reveal mx-auto mt-5 max-w-xl leading-relaxed text-cream/85 lg:mx-0">
                Join a cohort of builders for an unforgettable bootcamp experience. {registration.statusNote}
              </p>
              <ul className="reg-perks reg-reveal mx-auto mt-6 grid max-w-xl gap-2.5 text-left sm:grid-cols-2 lg:mx-0">
                {registration.perks.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-cream/90">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold text-burgundy">
                      <Check size={14} strokeWidth={3} aria-hidden="true" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <p className="reg-fee reg-reveal mt-6 font-accent text-sm tracking-wider text-gold/90">{registration.fee}</p>
              <div className="reg-cta reg-reveal mt-8 flex flex-col items-center gap-3 sm:flex-row lg:items-center">
                {url ? (
                  <ButtonLink href={url} target="_blank" rel="noopener noreferrer" variant="gold" className="shrink-0 whitespace-nowrap">
                    Register Now <ExternalLink size={16} aria-hidden="true" />
                  </ButtonLink>
                ) : (
                  <>
                    <Button type="button" variant="gold" disabled className="shrink-0 whitespace-nowrap">
                      Register Now <ExternalLink size={16} aria-hidden="true" />
                    </Button>
                    <span className="text-sm text-cream/70">The registration link will be shared soon.</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
