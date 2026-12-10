"use client";

import type { RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useIntroDone } from "@/hooks/useIntro";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Registers a section's scroll animations once the intro has finished
 * (so trigger positions are measured on the untransformed page).
 * Everything created inside is scoped and reverted automatically on unmount.
 * Reduced-motion visitors get static content.
 */
export function useSectionScroll(
  scope: RefObject<HTMLElement | null>,
  setup: (ctx: { isDesktop: boolean; root: HTMLElement }) => void | (() => void),
) {
  const done = useIntroDone();
  useGSAP(
    () => {
      if (!done || !scope.current || prefersReducedMotion()) return;
      const root = scope.current;
      if (root.closest("[data-scene-layer]")) return;
      const mm = gsap.matchMedia();
      mm.add({ isDesktop: "(min-width: 768px)", isMobile: "(max-width: 767px)" }, (c) => {
        return setup({ isDesktop: Boolean(c.conditions?.isDesktop), root });
      }, root);
      return () => mm.revert();
    },
    { scope, dependencies: [done] },
  );
}
