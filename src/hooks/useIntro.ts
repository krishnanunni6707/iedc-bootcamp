"use client";

import { useSyncExternalStore } from "react";
import { getIntroPhase, getServerIntroPhase, subscribeIntro, type IntroPhase } from "@/lib/introState";

export function useIntroPhase(): IntroPhase {
  return useSyncExternalStore(subscribeIntro, getIntroPhase, getServerIntroPhase);
}

/** True once the landing page should be revealed (camera inside the O, or intro skipped). */
export function useIntroRevealed() {
  const p = useIntroPhase();
  return p === "reveal" || p === "done";
}

/** True once the intro overlay is gone and scrolling is enabled. */
export function useIntroDone() {
  return useIntroPhase() === "done";
}
