"use client";

import type Lenis from "lenis";
import { TUNING } from "@/data/scenes";
import { ScrollTrigger } from "@/lib/gsap";
import { getSceneDistance, getSceneScrollTarget } from "@/lib/sceneState";

/** Shared Lenis instance (null when reduced motion is on or before mount). */
let lenis: Lenis | null = null;

/* ---------- scroll locking (named, so intro + menu can't unlock each other) ---------- */
const locks = new Set<string>();
let held = { x: 0, y: 0 };
const isFormField = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]");
const block = (e: Event) => {
  if (e.cancelable) e.preventDefault();
};
const blockKeys = (e: KeyboardEvent) => {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key) && !isFormField(e.target)) e.preventDefault();
};
const pin = () => {
  if (window.scrollX !== held.x || window.scrollY !== held.y) window.scrollTo(held.x, held.y);
};

/**
 * Locks page scrolling without toggling `overflow` (which would hide the scrollbar
 * and shift the layout by its width at the end of the intro).
 */
export function lockScroll(locked: boolean, key = "default") {
  const wasLocked = locks.size > 0;
  if (locked) locks.add(key);
  else locks.delete(key);
  const isLocked = locks.size > 0;
  if (isLocked === wasLocked) return;
  if (isLocked) {
    held = { x: window.scrollX, y: window.scrollY };
    lenis?.stop();
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);
    window.addEventListener("scroll", pin);
  } else {
    lenis?.start();
    window.removeEventListener("wheel", block);
    window.removeEventListener("touchmove", block);
    window.removeEventListener("keydown", blockKeys);
    window.removeEventListener("scroll", pin);
  }
}

let anchorScrolling = false;
let anchorTimer: ReturnType<typeof setTimeout> | null = null;

export function setAnchorScrolling(active: boolean, maxMs = 1500) {
  anchorScrolling = active;
  if (anchorTimer) {
    clearTimeout(anchorTimer);
    anchorTimer = null;
  }
  if (active) {
    anchorTimer = setTimeout(() => {
      anchorScrolling = false;
      anchorTimer = null;
    }, maxMs);
  }
}

/** Pace of every automatic move between scenes, whether started by the wheel, a swipe or a link */
export function glideOptions(target: number) {
  const vh = Math.abs(target - (lenis?.scroll ?? window.scrollY)) / window.innerHeight;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const secPerVh = touch ? TUNING.touchSettleSecPerVh : TUNING.settleSecPerVh;
  const maxSec = touch ? TUNING.touchSettleMaxSec : TUNING.settleMaxSec;
  return {
    duration: Math.min(maxSec, Math.max(0.7, vh * secPerVh)),
    easing: (t: number) => 1 - (1 - t) ** 1.3, // near-even pace with a soft landing
  };
}

let jumpId = 0;
let jumping = false;
export function isSceneJumping() {
  return jumping;
}

/** Cross-fades to a distant scene instead of racing through everything in between. */
async function fadeToScene(top: number) {
  const id = ++jumpId;
  const stage = document.querySelector<HTMLElement>("[data-scene-stage]");
  const fade = (opacity: number) => {
    if (!stage) return Promise.resolve();
    stage.style.transition = `opacity ${TUNING.jumpFadeMs}ms ease-in-out`;
    stage.style.opacity = String(opacity);
    return new Promise((r) => setTimeout(r, TUNING.jumpFadeMs));
  };
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  setAnchorScrolling(true, TUNING.jumpFadeMs * 2 + 1000);
  await fade(0);
  if (id !== jumpId) return; // another link was clicked meanwhile
  jumping = true;
  lenis?.scrollTo(top, { immediate: true, force: true });
  await frame();
  await frame();
  // Skip the scrub's catch-up, which would replay every scene in between
  ScrollTrigger.getAll().forEach((t) => t.getTween?.()?.progress(1));
  jumping = false;
  if (id !== jumpId) return;
  await fade(1);
  if (id !== jumpId) return;
  stage?.style.removeProperty("transition");
  stage?.style.removeProperty("opacity");
  setAnchorScrolling(false);
}

export function isAnchorScrolling() {
  return anchorScrolling;
}

export function isScrollLocked() {
  return locks.size > 0;
}

export function setLenis(instance: Lenis | null) {
  lenis = instance;
  if (lenis && locks.size > 0) lenis.stop();
}
export function getLenis() {
  return lenis;
}

export function scrollToHash(hash: string, attempt = 0) {
  lockScroll(false, "scene-pause");
  // e.g. a link inside the mobile menu: wait for the menu to close and release its lock
  if (locks.size > 0) {
    if (attempt < 30) setTimeout(() => scrollToHash(hash, attempt + 1), 50);
    return;
  }
  const sceneTop = getSceneScrollTarget(hash);
  if (sceneTop !== null) {
    if (lenis && getSceneDistance(hash) > 1) {
      void fadeToScene(sceneTop);
    } else if (lenis) {
      const glide = glideOptions(sceneTop);
      setAnchorScrolling(true, glide.duration * 1000 + 500);
      lenis.scrollTo(sceneTop, { ...glide, onComplete: () => setAnchorScrolling(false) });
    } else {
      setAnchorScrolling(true);
      window.scrollTo({ top: sceneTop, behavior: "smooth" });
      setTimeout(() => setAnchorScrolling(false), 900);
    }
    history.replaceState(null, "", hash);
    return;
  }
  const target = hash === "#home" ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  const navOffset = -(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72) + 2;
  setAnchorScrolling(true);
  if (lenis) {
    lenis.scrollTo(target, {
      offset: target === 0 ? 0 : navOffset,
      duration: 1.4,
      onComplete: () => setAnchorScrolling(false),
    });
  } else {
    const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY + navOffset;
    window.scrollTo({ top, behavior: "smooth" });
    setTimeout(() => setAnchorScrolling(false), 900);
  }
  history.replaceState(null, "", hash);
}
