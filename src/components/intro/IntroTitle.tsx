"use client";

import type { Ref } from "react";
import { Sparkle } from "@/components/illustrations/Ornaments";
import { TitleLogo } from "@/components/ui/TitleLogo";

/**
 * Intro lettering: the official IEDC BOOTCAMP artwork in its "portal" form — the hollow
 * of the first O in BOOTCAMP is genuinely transparent, so the camera can fly through it.
 */
export function IntroTitle({ logoRef }: { logoRef: Ref<HTMLDivElement> }) {
  return (
    <div className="intro-stage relative flex select-none flex-col items-center text-center" style={{ perspective: "900px" }}>
      <TitleLogo portal priority boxRef={logoRef} className="w-[min(90vw,940px,140svh)]" />
      <p className="intro-tagline mt-4 font-accent text-sm font-semibold tracking-[0.5em] text-maroon/80 sm:mt-6 sm:text-base">
        IEDC · ASIET
      </p>
      {[
        { l: "2%", t: "6%", s: 22, d: "0s" },
        { l: "95%", t: "10%", s: 28, d: "0.6s" },
        { l: "14%", t: "86%", s: 18, d: "1.1s" },
        { l: "84%", t: "80%", s: 24, d: "0.3s" },
        { l: "50%", t: "-4%", s: 18, d: "0.9s" },
      ].map((p, i) => (
        <Sparkle
          key={i}
          className="intro-sparkle animate-twinkle pointer-events-none absolute"
          style={{ left: p.l, top: p.t, width: p.s, height: p.s, animationDelay: p.d, filter: "drop-shadow(0 0 6px #F9B900)" }}
        />
      ))}
    </div>
  );
}
