/**
 * Tiny external store that tracks the intro lifecycle so any component
 * (hero entrance, scroll animations, navbar) can react to it.
 *
 *  idle    → server render / before the intro decides what to do
 *  playing → the cinematic camera journey is running
 *  reveal  → the camera is inside the O; the landing page should animate in
 *  done    → intro removed, scrolling unlocked
 */
export type IntroPhase = "idle" | "playing" | "reveal" | "done";

let phase: IntroPhase = "idle";
const listeners = new Set<() => void>();

export function getIntroPhase() {
  return phase;
}
export function getServerIntroPhase(): IntroPhase {
  return "idle";
}
export function setIntroPhase(next: IntroPhase) {
  const order: IntroPhase[] = ["idle", "playing", "reveal", "done"];
  // never move backwards (e.g. skip pressed after reveal)
  if (order.indexOf(next) <= order.indexOf(phase)) return;
  phase = next;
  listeners.forEach((l) => l());
}
export function subscribeIntro(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
