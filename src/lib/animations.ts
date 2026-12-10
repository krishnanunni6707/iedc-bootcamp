"use client";

import { gsap, ScrollTrigger } from "./gsap";

/** Shared motion vocabulary so every section moves the same way. */
export const motionTokens = {
  ease: "power3.out",
  easeSoft: "power2.out",
  durFast: 0.6,
  dur: 0.9,
  durSlow: 1.3,
  stagger: 0.1,
};

/** Fade + rise children of `scope` matched by `selector` when they enter the viewport. */
export function revealOnScroll(
  targets: gsap.TweenTarget,
  trigger: Element,
  opts: { y?: number; scale?: number; stagger?: number; start?: string; delay?: number; rotateX?: number; once?: boolean } = {},
) {
  return gsap.from(targets, {
    opacity: 0,
    y: opts.y ?? 40,
    scale: opts.scale ?? 1,
    rotateX: opts.rotateX ?? 0,
    duration: motionTokens.dur,
    ease: motionTokens.ease,
    stagger: opts.stagger ?? motionTokens.stagger,
    delay: opts.delay ?? 0,
    scrollTrigger: {
      trigger,
      start: opts.start ?? "top 84%",
      ...(opts.once ? { once: true } : { toggleActions: "play none none reverse" }),
    },
  });
}

/** Clip-path reveal used for headings and framed images. */
export function maskReveal(target: gsap.TweenTarget, trigger: Element, from: "bottom" | "left" | "center" = "bottom") {
  const clip =
    from === "left" ? "inset(0% 100% 0% 0%)" : from === "center" ? "inset(50% 50% 50% 50% round 40%)" : "inset(100% 0% 0% 0%)";
  return gsap.fromTo(
    target,
    { clipPath: clip, opacity: 1 },
    {
      clipPath: "inset(0% 0% 0% 0% round 0%)",
      duration: 1.2,
      ease: "power3.inOut",
      scrollTrigger: { trigger, start: "top 82%", toggleActions: "play none none reverse" },
    },
  );
}

/** Draw SVG strokes marked with [data-draw] inside `scope`. */
export function drawStrokes(scope: Element, trigger: Element = scope, start = "top 86%") {
  const paths = scope.querySelectorAll<SVGGeometryElement>("[data-draw]");
  paths.forEach((p) => {
    const len = p.getTotalLength?.() ?? 400;
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
  });
  return gsap.to(paths, {
    strokeDashoffset: 0,
    duration: 1.4,
    ease: "power2.inOut",
    stagger: 0.08,
    scrollTrigger: { trigger, start, toggleActions: "play none none reverse" },
  });
}

export function refreshScroll() {
  ScrollTrigger.refresh();
}

/**
 * "Gold ink" reveal for <TitleLogo>: sweeps the soft diagonal mask across the artwork while a
 * glowing band rides the front, so the title looks painted on rather than cut out.
 */
export function inkReveal(tl: gsap.core.Timeline, logo: Element | null | undefined, at: number, duration = 1.7) {
  if (!logo) return tl;
  const art = logo.querySelector(".title-art");
  const edge = logo.querySelector(".title-ink-edge");
  if (art) tl.set(art, { opacity: 1 }, at);
  tl.fromTo(logo, { "--ink": "-20%" }, { "--ink": "120%", duration, ease: "sine.inOut" }, at);
  if (edge) {
    tl.fromTo(edge, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, at);
    tl.to(edge, { opacity: 0, duration: 0.45, ease: "power1.in" }, at + duration - 0.4);
  }
  return tl;
}
