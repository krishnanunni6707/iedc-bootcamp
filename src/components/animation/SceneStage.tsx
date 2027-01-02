"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ArtImage } from "@/components/ui/ArtImage";
import {
  SCENES,
  TUNING,
  getDirectionalOffset,
  getSceneScrollVh,
  type RevealDirection,
  type SceneConfig,
} from "@/data/scenes";
import { useIntroDone } from "@/hooks/useIntro";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSceneState } from "@/hooks/useSceneState";
import {
  emitSceneFrame,
  getSceneScrollTarget,
  getSceneState,
  setActiveScene,
  setStageEnabled,
  setSceneTargets,
  type SceneFrame,
} from "@/lib/sceneState";
import { getLenis, glideOptions, isAnchorScrolling, isSceneJumping, isScrollLocked, setAnchorScrolling } from "@/lib/scroll";
import { playMascotLandSound } from "@/lib/sound";

export type StageSceneEntry = {
  config: SceneConfig;
  node: ReactNode;
};

type ResolvedPiece = {
  el: HTMLElement;
  from: RevealDirection;
  offsetX: number;
  offsetY: number;
  groupIndex: number;
  kind?: "mascotDrop";
};

type ResolvedGroup = {
  id: string;
  weight: number;
  pieces: ResolvedPiece[];
};

type ResolvedTitle = {
  beatEl: HTMLElement | null;
  beatTitleEl: HTMLElement | null;
  beatHazeEl: HTMLElement | null;
  archEl: HTMLElement | null;
  archPaths: { el: SVGGeometryElement; len: number }[];
  wordEls: HTMLElement[];
  shimmerEl: HTMLElement | null;
  dividerLines: HTMLElement[];
  dividerMotifs: HTMLElement[];
  particles: HTMLElement[];
  parallaxLayers: HTMLElement[];
};

type Segment = {
  startT: number;
  endT: number;
  activeIndex: number;
  backdropOpacity: number;
};

type PausePoint = {
  time: number;
  tag: string;
};

type MascotLandPoint = {
  time: number;
  el: HTMLElement;
  tag: string;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function makeTitleParticles(titleId: string) {
  let seed = Array.from(titleId).reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7);
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  return Array.from({ length: 24 }, () => ({
    left: `${8 + random() * 84}%`,
    top: `${12 + random() * 72}%`,
    size: `${1.5 + random() * 2.5}px`,
    opacity: `${0.3 + random() * 0.55}`,
    driftX: `${Math.round((random() - 0.5) * 44)}`,
    driftY: `${Math.round(-18 - random() * 36)}`,
  }));
}

function resolveSceneTitle(layer: HTMLElement, cfg: SceneConfig): ResolvedTitle | null {
  if (!cfg.title) return null;
  const titleSource = layer.querySelector<HTMLElement>("[data-scene-title-source]");
  const titleText = titleSource?.dataset.sceneTitleSource?.replace(/\s+/g, " ").trim();
  if (!titleText) return null;

  const beatEl = layer.querySelector<HTMLElement>("[data-scene-title-beat]");
  const beatTitleEl = beatEl?.querySelector<HTMLElement>("[data-title-beat-text]") ?? null;
  const beatHazeEl = beatEl?.querySelector<HTMLElement>("[data-title-beat-haze]") ?? null;
  const archEl = beatEl?.querySelector<HTMLElement>("[data-title-arch]") ?? null;
  const shimmerEl = beatTitleEl?.querySelector<HTMLElement>("[data-title-shimmer]") ?? null;
  const dividerLines = beatEl
    ? Array.from(beatEl.querySelectorAll<HTMLElement>("[data-title-divider-line]"))
    : [];
  const dividerMotifs = beatEl
    ? Array.from(beatEl.querySelectorAll<HTMLElement>("[data-title-divider-motif]"))
    : [];
  const particles = beatEl
    ? Array.from(beatEl.querySelectorAll<HTMLElement>("[data-title-particle]"))
    : [];
  const parallaxLayers = beatEl
    ? Array.from(beatEl.querySelectorAll<HTMLElement>("[data-title-parallax]"))
    : [];
  const archPaths = archEl
    ? Array.from(archEl.querySelectorAll<SVGGeometryElement>("[data-title-arch-path]")).map((path) => ({
        el: path,
        len: path.getTotalLength(),
      }))
    : [];

  if (!beatTitleEl) return null;
  beatTitleEl.id = cfg.title.titleId;
  const fragment = document.createDocumentFragment();
  const wordEls: HTMLElement[] = [];
  titleText.split(" ").forEach((word, index, words) => {
    const mask = document.createElement("span");
    mask.className = "scene-title-word-mask";
    const wordEl = document.createElement("span");
    wordEl.className = "scene-title-word";
    wordEl.textContent = word;
    mask.append(wordEl);
    fragment.append(mask);
    wordEls.push(wordEl);
    if (index < words.length - 1) fragment.append(document.createTextNode(" "));
  });
  if (shimmerEl) beatTitleEl.replaceChildren(fragment, shimmerEl);
  else beatTitleEl.replaceChildren(fragment);

  [beatEl, beatTitleEl, beatHazeEl, archEl, shimmerEl, ...dividerMotifs, ...dividerLines, ...particles, ...parallaxLayers].forEach((el) => {
    if (el) el.dataset.stageAnim = "1";
  });
  archPaths.forEach(({ el }) => {
    (el as unknown as HTMLElement).dataset.stageAnim = "1";
  });

  return {
    beatEl,
    beatTitleEl,
    beatHazeEl,
    archEl,
    archPaths,
    wordEls,
    shimmerEl,
    dividerLines,
    dividerMotifs,
    particles,
    parallaxLayers,
  };
}

/** Pixels a flow track must travel so its last row clears the stage; 0 when it already fits. */
function getFlowOverflow(track: HTMLElement, layer: HTMLElement): number {
  const container = track.parentElement ?? layer;
  const cs = window.getComputedStyle(container);
  const padV = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
  const over = track.scrollHeight - Math.max(200, (container.clientHeight || window.innerHeight) - padV);
  if (over <= 8) return 0;
  // The footer must stop flush with the bottom edge of the screen
  return layer.dataset.sceneLayer === "footer" ? over : over + 24;
}

function resolveSceneGroups(layer: HTMLElement, cfg: SceneConfig, mobile: boolean): ResolvedGroup[] {
  const seen = new Set<HTMLElement>();
  const resolved: ResolvedGroup[] = [];

  cfg.groups.forEach((group, gIdx) => {
    const pieces: ResolvedPiece[] = [];
    for (const spec of group.items) {
      layer.querySelectorAll<HTMLElement>(spec.selector).forEach((el) => {
        if (window.getComputedStyle(el).display === "none") return;
        if (seen.has(el)) return;
        for (const s of seen) {
          if (s.contains(el) || el.contains(s)) return;
        }
        seen.add(el);
        let x: number;
        let y: number;
        if (spec.kind === "mascotDrop") {
          const rect = el.getBoundingClientRect();
          x = 0;
          y = Math.round(Math.min(mobile ? -220 : -280, -(rect.top + rect.height + (mobile ? 24 : 36))));
        } else {
          ({ x, y } = getDirectionalOffset(spec.from, spec.distance, mobile));
        }
        pieces.push({
          el,
          from: spec.from,
          offsetX: x,
          offsetY: y,
          groupIndex: gIdx,
          kind: spec.kind,
        });
      });
    }
    if (pieces.length > 0) {
      resolved.push({
        id: group.id,
        weight: group.weight ?? 1,
        pieces,
      });
    }
  });

  return resolved;
}

/**
 * Sticky dynamic-viewport stage with one z-stacked layer per section and a
 * master scrubbed GSAP timeline driven by a dynamic-viewport spacer.
 */
export function SceneStage({ scenes }: { scenes: StageSceneEntry[] }) {
  const reduced = useReducedMotion();
  const introDone = useIntroDone();
  const { stageEnabled } = useSceneState();
  const stageRef = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const sceneCount = scenes.length;

  useEffect(() => {
    setStageEnabled(!reduced);
    return () => setStageEnabled(false);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [reduced]);

  // Cancel anchor suppression if user takes manual wheel control; swipes are ignored until the move ends
  useEffect(() => {
    const lenis = getLenis();
    if (!lenis) return;
    return lenis.on("virtual-scroll", ({ event }: { event: WheelEvent | TouchEvent }) => {
      if (event.type === "wheel" && isAnchorScrolling()) setAnchorScrolling(false);
    });
  }, [introDone]);

  // Keyboard Tab into an off-screen scene scrolls the stage to reveal that scene
  useEffect(() => {
    if (reduced || !stageRef.current) return;
    const el = stageRef.current;
    const onFocusIn = (e: FocusEvent) => {
      const layer = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-scene-layer]");
      const id = layer?.dataset.sceneLayer;
      if (!id || id === getSceneState().activeId) return;
      const targetPx = getSceneScrollTarget(id);
      if (targetPx === null) return;
      setAnchorScrolling(true);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(targetPx, { duration: 0.65, onComplete: () => setAnchorScrolling(false) });
      else {
        window.scrollTo({ top: targetPx, behavior: "smooth" });
        setTimeout(() => setAnchorScrolling(false), 700);
      }
    };
    el.addEventListener("focusin", onFocusIn);
    return () => el.removeEventListener("focusin", onFocusIn);
  }, [reduced]);

  useEffect(() => {
    if (reduced || !stageEnabled || !introDone || !stageRef.current || !spacerRef.current) return;

    const activeScenes = SCENES.slice(0, sceneCount);
    const stage = stageRef.current;
    const spacer = spacerRef.current;
    const layers = activeScenes.map((cfg) => stage.querySelector<HTMLElement>(`[data-scene-layer="${cfg.id}"]`));

    let tl: gsap.core.Timeline | null = null;
    let st: ScrollTrigger | null = null;
    let lerpTimer: ReturnType<typeof setTimeout> | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let refreshing = false;
    let settleTimer: ReturnType<typeof setTimeout> | null = null;
    let gliding = false;
    let touching = false;
    let lastDir = 1;
    /** Where the page last came to rest; NaN while leftover wheel momentum may still arrive */
    let restY = 0;
    let lastWheel = 0;
    let lastDelta = 0;
    let landedAt = -1;
    /** Per transition, in px: previous scene complete at `hold`, moves between `from` and `to` */
    let getTransitions: () => { hold: number; from: number; to: number }[] = () => [];

    // A menu or an in-page link can stop the glide without onComplete
    const isGliding = () => gliding && getLenis()?.isScrolling === "smooth" && !isAnchorScrolling();
    const glideTo = (target: number) => {
      const lenis = getLenis();
      if (!lenis) return;
      gliding = true;
      lenis.scrollTo(target, {
        ...glideOptions(target),
        onComplete: () => {
          gliding = false;
          landedAt = performance.now();
          restY = landedAt - lastWheel < TUNING.settleIdleMs ? NaN : target;
        },
      });
      armSettle();
    };
    const settle = () => {
      settleTimer = null;
      const lenis = getLenis();
      if (!lenis || touching || refreshing) return;
      if (isGliding() || isScrollLocked() || isAnchorScrolling()) return armSettle();
      gliding = false;
      const y = lenis.scroll;
      const list = getTransitions();
      const mid = list.find((t) => y > t.from && y < t.to - 2);
      if (mid) return glideTo(lastDir > 0 ? mid.to : mid.hold);
      // Moved on from a scene that was already complete (touch, keys): go to the next one
      const next = list.find((t) => y >= t.hold - 2 && y <= t.from);
      if (next && restY >= next.hold - 2 && y > restY + 10) return glideTo(next.to);
      restY = y;
    };
    const armSettle = () => {
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, TUNING.settleIdleMs);
    };
    /**
     * One finger gesture: "ignore" does nothing (a move is playing or this swipe already started one),
     * "drag" scrolls inside a section taller than the screen, "native" is left to the browser.
     */
    let swipe: { mode: "pending" | "ignore" | "drag" | "native"; x: number; y: number; at: number; speed: number; lo: number; hi: number } | null = null;
    const clampSwipe = (y: number) => Math.max(swipe!.lo, Math.min(swipe!.hi, y));
    const onSwipe = (event: TouchEvent, lenis: NonNullable<ReturnType<typeof getLenis>>) => {
      if (event.type === "touchstart" || !swipe) return;
      if (event.touches.length > 1) swipe.mode = "native"; // pinch zoom
      if (swipe.mode === "native") return;
      (event as Event & { lenisStopPropagation?: boolean }).lenisStopPropagation = true;
      if (event.type !== "touchmove") return;
      const { clientX, clientY } = event.touches[0];
      const dy = swipe.y - clientY;
      const y = lenis.scroll;
      if (swipe.mode === "pending") {
        const dx = Math.abs(swipe.x - clientX);
        // Sideways, or pull-to-refresh at the very top
        if (dx > Math.abs(dy) || (dy < 0 && y <= 0)) {
          swipe.mode = "native";
          return;
        }
      }
      // Without this the browser scrolls on its own momentum, which nothing can stop
      if (event.cancelable) event.preventDefault();
      if (swipe.mode === "pending") {
        if (Math.abs(dy) < TUNING.swipePx) return;
        const list = getTransitions();
        const next = dy > 0 ? list.find((t) => y >= t.hold - 2 && y < t.to - 2) : list.find((t) => y > t.hold + 2 && y <= t.to + 2);
        if (next) {
          swipe.mode = "ignore";
          lastDir = Math.sign(dy);
          return glideTo(dy > 0 ? next.to : next.hold);
        }
        swipe.mode = "drag";
        swipe.lo = list.findLast((t) => t.to <= y + 2)?.to ?? 0;
        swipe.hi = list.find((t) => t.hold >= y - 2)?.hold ?? lenis.limit;
      }
      if (swipe.mode !== "drag") return;
      const now = performance.now();
      swipe.speed = (swipe.speed + dy / Math.max(1, now - swipe.at)) / 2;
      swipe.at = now;
      swipe.y = clientY;
      lenis.scrollTo(clampSwipe(y + dy), { immediate: true });
    };
    const onInput = ({ deltaX, deltaY, event }: { deltaX: number; deltaY: number; event: WheelEvent | TouchEvent }) => {
      const lenis = getLenis();
      if (!lenis || isScrollLocked()) return;
      if (event.type !== "wheel") return onSwipe(event as TouchEvent, lenis);
      if (deltaY === 0 || event.ctrlKey) return;
      const newGesture = performance.now() - lastWheel > TUNING.settleIdleMs;
      const push = newGesture || Math.abs(deltaY) > lastDelta * 1.5;
      lastWheel = performance.now();
      lastDelta = Math.abs(deltaY);
      const swallow = () => {
        if (event.cancelable) event.preventDefault();
        (event as Event & { lenisStopPropagation?: boolean }).lenisStopPropagation = true;
      };
      if (isGliding()) {
        // More notches the same way must neither interrupt the move nor skip a scene
        if (Math.sign(deltaY) === lastDir) return swallow();
        // Turning back takes over from where the page is now
        gliding = false;
        lenis.scrollTo(lenis.scroll, { immediate: true });
      } else if (newGesture && deltaY > 0 && deltaY >= Math.abs(deltaX) && !isAnchorScrolling()) {
        const y = lenis.scroll;
        const next = getTransitions().find((t) => y >= t.hold - 2 && y <= t.from);
        if (next) {
          swallow();
          lastDir = 1;
          return glideTo(next.to);
        }
      }
      if (push) landedAt = -1;
      // The fading momentum of the flick that caused the move must not drag the page out of the scene it reached
      if (landedAt >= 0 && performance.now() - landedAt < TUNING.momentumMs && Math.sign(deltaY) === lastDir) swallow();
      armSettle();
    };
    const onScroll = (l: { direction: number; velocity: number; isScrolling: boolean | string }) => {
      if (isGliding()) return;
      if (l.direction) lastDir = l.direction;
      // Do not wait for the last crawling pixels of the smooth wheel; native momentum must end by itself
      if (!settleTimer || l.isScrolling === "native" || Math.abs(l.velocity) > 3) armSettle();
    };
    const onTouchStart = (e: TouchEvent) => {
      touching = true;
      if (e.touches.length > 1) return;
      const now = performance.now();
      const busy = isGliding() || isAnchorScrolling() || (landedAt >= 0 && now - landedAt < TUNING.touchRestMs);
      const { clientX, clientY } = e.touches[0];
      // A finger put down stops a rolling flick
      const lenis = getLenis();
      if (!busy && lenis?.isScrolling === "smooth") lenis.scrollTo(lenis.scroll, { immediate: true });
      swipe = { mode: busy ? "ignore" : "pending", x: clientX, y: clientY, at: now, speed: 0, lo: 0, hi: 0 };
    };
    const onTouchEnd = (e: TouchEvent) => {
      touching = e.touches.length > 0;
      if (touching) return;
      const lenis = getLenis();
      // A finger that stopped before lifting does not flick
      if (lenis && swipe?.mode === "drag" && performance.now() - swipe.at < 80) {
        lenis.scrollTo(clampSwipe(lenis.scroll + swipe.speed * TUNING.flickMs), { lerp: 0.08 });
      }
      swipe = null;
      armSettle();
    };
    const offInput = getLenis()?.on("virtual-scroll", onInput);
    const offScroll = getLenis()?.on("scroll", onScroll);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    const restoreLerp = () => {
      if (lerpTimer) {
        clearTimeout(lerpTimer);
        lerpTimer = null;
      }
      const lenis = getLenis();
      if (lenis) lenis.options.lerp = TUNING.baseLerp;
    };

    const onRefreshInit = () => {
      refreshing = true;
    };
    const onRefreshDone = () => {
      refreshing = false;
    };
    ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
    ScrollTrigger.addEventListener("refresh", onRefreshDone);

    const buildTimeline = () => {
      st?.kill();
      tl?.kill();
      restoreLerp();
      gliding = false;

      // Reset prior scroll-scrubbed styles before rebuilding the stage timeline.
      layers.forEach((layer, i) => {
        if (!layer) return;
        const cfg = activeScenes[i];
        gsap.set(layer, { clearProps: "transform,opacity,visibility,filter,clipPath,pointerEvents" });
        const contentRoot = layer.querySelector<HTMLElement>("[data-scene-content]");
        if (contentRoot) {
          gsap.set(contentRoot, { clearProps: "transform,opacity,visibility" });
          if (cfg.title) gsap.set(contentRoot, { autoAlpha: 0, y: 24 });
        }
        layer.querySelectorAll<HTMLElement>("[data-stage-anim='1']").forEach((node) => {
          const isHeroAnim = node.classList.contains("hero-anim");
          gsap.set(node, {
            clearProps: isHeroAnim
              ? "x,y,yPercent,scale,scaleX,rotation,filter,willChange"
              : "x,y,yPercent,scale,scaleX,rotation,opacity,filter,clipPath,letterSpacing,strokeDasharray,strokeDashoffset,backgroundPosition,willChange",
          });
          if (isHeroAnim && node.style.opacity !== "" && Number(node.style.opacity) < 1) {
            gsap.set(node, { opacity: 1 });
          }
          delete node.dataset.stageAnim;
        });
        gsap.set(layer, {
          autoAlpha: i === 0 ? 1 : 0,
          pointerEvents: i === 0 ? "auto" : "none",
        });
      });

      const mobile = window.innerWidth < 768;
      const perGroupVh = mobile ? TUNING.mobilePerGroupLength : TUNING.perGroupLength;
      const exitVh = mobile ? TUNING.mobileExitLength : TUNING.exitLength;
      const endHoldVhBase = mobile ? TUNING.mobileSceneEndHold : TUNING.sceneEndHold;
      const vhDur = (vh: number) => Math.max(0.05, vh / 100);

      // Resolve Title blocks & active component groups per scene
      const sceneTitles = activeScenes.map((cfg, idx) =>
        idx > 0 && layers[idx] ? resolveSceneTitle(layers[idx]!, cfg) : null,
      );
      const sceneGroups = activeScenes.map((cfg, idx) =>
        layers[idx] ? resolveSceneGroups(layers[idx]!, cfg, mobile) : [],
      );
      const sceneFlowVh = activeScenes.map((cfg, idx) => {
        if (!cfg.autoFlow || !layers[idx]) return 0;
        const flowTrack = layers[idx]!.querySelector<HTMLElement>("[data-flow-track]");
        if (!flowTrack) return 0;
        return (getFlowOverflow(flowTrack, layers[idx]!) / window.innerHeight) * 100;
      });
      const scrollWrappers = Array.from(spacer.querySelectorAll<HTMLElement>("[data-scene-scroll-wrapper]"));
      activeScenes.forEach((cfg, idx) => {
        const wrapper = scrollWrappers.find((candidate) => candidate.dataset.sceneScrollWrapper === cfg.id);
        if (wrapper) {
          wrapper.style.height = `${getSceneScrollVh(cfg, idx, activeScenes.length, mobile) + sceneFlowVh[idx]}dvh`;
        }
      });
      sceneGroups.forEach((groups) =>
        groups.forEach((g) =>
          g.pieces.forEach((p) => {
            p.el.dataset.stageAnim = "1";
          }),
        ),
      );

      const master = gsap.timeline({ defaults: { ease: "none" } });
      const segments: Segment[] = [];
      const sceneStartTimes: number[] = [];
      /** When scene i is complete, its internal flow included */
      const holdTimes: number[] = [0];
      const navTargetTimes: number[] = new Array(activeScenes.length).fill(0);
      const pausePoints: PausePoint[] = [];
      const mascotLandPoints: MascotLandPoint[] = [];
      const flowTracks: { el: HTMLElement; isSchedule: boolean }[] = [];

      let cursor = 0;

      for (let i = 0; i < activeScenes.length; i++) {
        const cfg = activeScenes[i];
        const currLayer = layers[i];
        const prevLayer = i > 0 ? layers[i - 1] : null;
        const currTitle = sceneTitles[i];
        const groups = sceneGroups[i];
        const isSilk = cfg.id === "register" || cfg.id === "footer";

        if (i === 0) {
          // Hero starts settled at scroll = 0; hold briefly before Hero exit
          navTargetTimes[0] = 0;
          const homeHoldD = vhDur(mobile ? TUNING.mobileHomeHoldVh : TUNING.homeHoldVh);
          segments.push({ startT: 0, endT: cursor + homeHoldD, activeIndex: 0, backdropOpacity: 0 });
          cursor += homeHoldD;
          continue;
        }

        /* ---------- 1. SCENE EXIT of scene i - 1 (groups first, Title leaves LAST) ---------- */
        const exitStart = cursor;
        const exitD = vhDur(exitVh);
        if (prevLayer) {
          const prevCfg = activeScenes[i - 1];
          const prevGroups = sceneGroups[i - 1];
          const isPrevSilk = prevCfg.id === "register" || prevCfg.id === "footer";
          const isHeroToAbout = prevCfg.id === "home" && cfg.id === "about";

          const bodyExitSpan = exitD;

          if (prevCfg.hasFlow) {
            // Flowing timeline exits visible tail items first before title
            const tlItems = Array.from(prevLayer.querySelectorAll<HTMLElement>(".tl-item"));
            const tailItems = tlItems.slice(Math.max(0, tlItems.length - 4));
            const tailEl = prevLayer.querySelector<HTMLElement>(".schedule-tail");
            const sideEls = Array.from(prevLayer.querySelectorAll<HTMLElement>(".side-item"));
            const exitList = [...tailItems, ...(tailEl ? [tailEl] : []), ...sideEls].filter(
              (n) => window.getComputedStyle(n).display !== "none",
            );
            exitList.forEach((node, idx) => {
              node.dataset.stageAnim = "1";
              const pStart = exitStart + (idx / Math.max(1, exitList.length)) * (bodyExitSpan * 0.28);
              const pDur = bodyExitSpan * 0.7;
              master.to(node, { y: -70, ease: "power2.in", duration: pDur }, pStart);
              master.to(node, { opacity: 0, duration: pDur * 0.5, ease: "power1.in" }, pStart + pDur * 0.5);
            });
          } else {
            const totalGroups = prevGroups.length;
            for (let gIdx = totalGroups - 1; gIdx >= 0; gIdx--) {
              const revPos = totalGroups - 1 - gIdx;
              const gStart = exitStart + (revPos / Math.max(1, totalGroups)) * (bodyExitSpan * 0.34);
              const gDur = bodyExitSpan * 0.66;
              const gPieces = prevGroups[gIdx].pieces;
              for (const piece of gPieces) {
                const toX = piece.kind === "mascotDrop" ? 0 : Math.round(piece.offsetX * 0.85);
                const toY = piece.kind === "mascotDrop" ? -140 : Math.round(piece.offsetY * 0.85);
                master.to(piece.el, { x: toX, y: toY, ease: "power2.in", duration: gDur }, gStart);
                if (prevCfg.id === "home") {
                  master.fromTo(
                    piece.el,
                    { opacity: 1 },
                    { opacity: 0, duration: gDur * 0.5, ease: "power1.in", immediateRender: false },
                    gStart + gDur * 0.5,
                  );
                } else {
                  master.to(
                    piece.el,
                    { opacity: 0, duration: gDur * 0.5, ease: "power1.in" },
                    gStart + gDur * 0.5,
                  );
                }
              }
            }
          }

          if (prevCfg.id === "about") {
            const desert = prevLayer.querySelector<HTMLElement>(".about-desert");
            if (desert) {
              desert.dataset.stageAnim = "1";
              master.to(desert, { y: 90, opacity: 0, duration: exitD * 0.55, ease: "power2.in" }, exitStart + exitD * 0.4);
            }
          }

          if (isPrevSilk || isHeroToAbout) {
            master.to(prevLayer, { autoAlpha: 0, duration: exitD * 0.22, ease: "power1.in" }, exitStart + exitD * 0.78);
          } else {
            master.to(prevLayer, { autoAlpha: 0, duration: exitD * 0.16, ease: "power1.in" }, exitStart + exitD * 0.84);
          }
          master.set(prevLayer, { autoAlpha: 0, pointerEvents: "none" }, exitStart + exitD);

        }

        // The outgoing scene exits during the opening of this scene's title beat.
        cursor = exitStart;

        /* ---------- 2. TITLE-FIRST REVEAL + SEQUENTIAL GROUPS of scene i ---------- */
        const sceneStart = cursor;
        sceneStartTimes[i] = sceneStart;
        if (currLayer) {
          if (isSilk) {
            master.set(currLayer, { opacity: 0, visibility: "visible", pointerEvents: "auto" }, sceneStart);
            master.to(currLayer, { autoAlpha: 1, duration: Math.min(0.18, exitD * 0.45), ease: "power1.out" }, sceneStart);
          } else {
            master.set(currLayer, { autoAlpha: 1, pointerEvents: "auto" }, sceneStart);
          }

          // Initialize each beat before its title, then reveal section content from 80% onward.
          let groupCursor = sceneStart;
          if (currTitle) {
            const beatD = vhDur(TUNING.titleBeatVh);
            const wordStart = sceneStart + beatD * 0.1;
            const wordSpan = beatD * 0.3;
            const wordStagger = currTitle.wordEls.length > 1
              ? Math.min(0.08, wordSpan / currTitle.wordEls.length)
              : 0;
            const wordDuration = Math.max(0.08, wordSpan - wordStagger * Math.max(0, currTitle.wordEls.length - 1));
            const exitStart = sceneStart + beatD * 0.65;
            const exitDuration = beatD * 0.17;
            const contentStart = sceneStart + beatD * TUNING.titleContentStart;
            const contentRoot = currLayer.querySelector<HTMLElement>("[data-scene-content]");

            if (currTitle.beatEl) {
              master.set(currTitle.beatEl, { autoAlpha: 1 }, sceneStart);
              if (currTitle.beatHazeEl) {
                master.fromTo(
                  currTitle.beatHazeEl,
                  { scale: 0.96, opacity: 0 },
                  { scale: 1, opacity: 1, ease: "power2.out", duration: beatD * 0.18, immediateRender: false },
                  sceneStart,
                );
              }
              if (currTitle.archEl) {
                master.fromTo(
                  currTitle.archEl,
                  { scale: 0.9, opacity: 1 },
                  { scale: 1, opacity: 1, ease: "none", duration: beatD * 0.15, immediateRender: false },
                  sceneStart,
                );
              }
              currTitle.archPaths.forEach(({ el, len }) => {
                master.set(el, { strokeDasharray: len, strokeDashoffset: len }, sceneStart);
                master.to(
                  el,
                  { strokeDashoffset: 0, duration: beatD * 0.15, ease: "none" },
                  sceneStart,
                );
              });
              if (currTitle.wordEls.length) {
                master.fromTo(
                  currTitle.wordEls,
                  { yPercent: 100, opacity: 0, filter: "blur(8px)" },
                  {
                    yPercent: 0,
                    opacity: 1,
                    filter: "blur(0px)",
                    ease: "power3.out",
                    duration: wordDuration,
                    stagger: wordStagger,
                    immediateRender: false,
                  },
                  wordStart,
                );
              }
              if (currTitle.shimmerEl) {
                master.fromTo(
                  currTitle.shimmerEl,
                  { xPercent: -160, opacity: 0 },
                  { xPercent: 360, opacity: 0.8, ease: "none", duration: beatD * 0.15, immediateRender: false },
                  sceneStart + beatD * 0.35,
                );
                master.to(
                  currTitle.shimmerEl,
                  { opacity: 0, duration: beatD * 0.03, ease: "none" },
                  sceneStart + beatD * 0.47,
                );
              }
              if (currTitle.dividerLines.length) {
                master.fromTo(
                  currTitle.dividerLines,
                  { scaleX: 0, opacity: 0 },
                  { scaleX: 1, opacity: 1, ease: "power3.out", duration: beatD * 0.15, immediateRender: false },
                  sceneStart + beatD * 0.35,
                );
              }
              if (currTitle.dividerMotifs.length) {
                master.fromTo(
                  currTitle.dividerMotifs,
                  { scale: 0.65, opacity: 0 },
                  { scale: 1, opacity: 1, ease: "back.out(1.7)", duration: beatD * 0.15, immediateRender: false },
                  sceneStart + beatD * 0.35,
                );
              }
              if (currTitle.particles.length) {
                currTitle.particles.forEach((particle) => {
                  const targetOpacity = Number(particle.dataset.opacity ?? 0.6);
                  const driftX = Number(particle.dataset.driftX ?? 0);
                  const driftY = Number(particle.dataset.driftY ?? -24);
                  master.fromTo(
                    particle,
                    { x: 0, y: 0, opacity: 0 },
                    { x: driftX, y: driftY, opacity: targetOpacity, duration: beatD * 0.55, ease: "none", immediateRender: false },
                    sceneStart + beatD * 0.1,
                  );
                  master.to(
                    particle,
                    { opacity: 0, duration: exitDuration, ease: "none" },
                    exitStart,
                  );
                });
              }
              currTitle.parallaxLayers.forEach((element) => {
                master.to(
                  element,
                  {
                    x: Number(element.dataset.parallaxX ?? 0),
                    y: Number(element.dataset.parallaxY ?? -28),
                    duration: beatD,
                    ease: "none",
                  },
                  sceneStart,
                );
              });
              if (currTitle.beatTitleEl) {
                master.to(
                  currTitle.beatTitleEl,
                  {
                    yPercent: -14,
                    scale: 1.08,
                    opacity: 0,
                    filter: "blur(8px)",
                    ease: "power2.in",
                    duration: exitDuration,
                  },
                  exitStart,
                );
              }
              if (currTitle.archEl) {
                master.to(
                  currTitle.archEl,
                  { scale: 1.42, opacity: 0, duration: exitDuration, ease: "power2.in" },
                  exitStart,
                );
              }
              if (currTitle.dividerLines.length) {
                master.to(
                  currTitle.dividerLines,
                  { scaleX: 0, opacity: 0, duration: exitDuration, ease: "power2.in" },
                  exitStart,
                );
              }
              if (currTitle.dividerMotifs.length) {
                master.to(
                  currTitle.dividerMotifs,
                  { scale: 0.7, opacity: 0, duration: exitDuration, ease: "power2.in" },
                  exitStart,
                );
              }
              if (currTitle.beatHazeEl) {
                master.to(
                  currTitle.beatHazeEl,
                  { y: -18, scale: 1.06, opacity: 0, duration: exitDuration, ease: "power2.in" },
                  exitStart,
                );
              }
              master.to(currTitle.beatEl, { autoAlpha: 0, duration: exitDuration }, exitStart);
              if (contentRoot) {
                master.fromTo(
                  contentRoot,
                  { autoAlpha: 0, y: mobile ? 24 : 36 },
                  { autoAlpha: 1, y: 0, ease: "power3.out", duration: beatD * 0.2, immediateRender: false },
                  contentStart,
                );
              }
            }

            groupCursor = contentStart;
          }

          const groupWeight = groups.reduce((sum, group) => sum + group.weight, 0);
          const groupBudgetVh = currTitle
            ? TUNING.titleBeatVh * (1 - TUNING.titleContentStart)
            : groupWeight * perGroupVh;
          const perSceneGroupVh = groupWeight > 0 ? groupBudgetVh / groupWeight : 0;

          for (const g of groups) {
            for (const piece of g.pieces) {
              master.set(piece.el, { x: piece.offsetX, y: piece.offsetY, opacity: 0 }, 0);
            }
          }

          let lastLandedT = groupCursor;

          groups.forEach((group, gIdx) => {
            const sliceD = vhDur(group.weight * perSceneGroupVh);
            const arriveD = sliceD * (1 - TUNING.holdShare);
            const els = group.pieces;
            const n = els.length;
            const staggerStep = n > 1 ? Math.min(TUNING.stagger, (arriveD * 0.52) / (n - 1)) : 0;
            const itemDur = Math.max(0.08, arriveD - staggerStep * (n - 1));

            els.forEach((piece, k) => {
              const at = groupCursor + k * staggerStep;
              const isDrop = piece.kind === "mascotDrop";
              master.fromTo(
                piece.el,
                { x: piece.offsetX, y: piece.offsetY },
                { x: 0, y: 0, ease: isDrop ? "power2.in" : "power3.out", duration: itemDur, immediateRender: false },
                at,
              );
              master.fromTo(
                piece.el,
                { opacity: 0 },
                { opacity: 1, ease: "power1.out", duration: isDrop ? itemDur * 0.25 : itemDur * 0.4, immediateRender: false },
                at,
              );
              if (isDrop) {
                mascotLandPoints.push({
                  time: at + itemDur,
                  el: piece.el,
                  tag: `${cfg.id}-drop-${gIdx}-${k}`,
                });
              }
            });

            // The minimum piece duration can outlast the slice: wait for the last piece to really land
            lastLandedT = groupCursor + Math.max(arriveD, staggerStep * (n - 1) + itemDur);
            pausePoints.push({ time: lastLandedT, tag: `${cfg.id}-g${gIdx}` });
            groupCursor += sliceD;
          });

          // Internal flow scroll: always for Schedule, or autoFlow when tall content exceeds 100dvh
          const flowTrack = currLayer.querySelector<HTMLElement>("[data-flow-track]");
          if (cfg.hasFlow && flowTrack) {
            flowTrack.dataset.stageAnim = "1";
            master.set(flowTrack, { y: 0 }, 0);
            const flowStart = groupCursor;
            const flowD = vhDur(mobile ? TUNING.mobileScheduleFlowVh : TUNING.scheduleFlowVh);
            // Nav link for Schedule lands as the gold line reaches Diamond 1 while header is at top
            navTargetTimes[i] = flowStart + flowD * 0.08;

            master.fromTo(
              flowTrack,
              { y: 0 },
              {
                y: () => {
                  const container = flowTrack.parentElement ?? currLayer;
                  const avail = container.clientHeight || window.innerHeight;
                  return -Math.max(0, flowTrack.scrollHeight - avail + 56);
                },
                ease: "none",
                duration: flowD * 0.84,
              },
              flowStart + flowD * 0.08,
            );

            if (cfg.id === "schedule") {
              flowTracks.push({ el: flowTrack, isSchedule: true });
              const tlFill = currLayer.querySelector<HTMLElement>(".tl-fill");
              const tlTail = currLayer.querySelector<HTMLElement>(".schedule-tail");
              const linkLines = currLayer.querySelectorAll<HTMLElement>(".link-line");
              const sideItems = currLayer.querySelectorAll<HTMLElement>(".side-item");
              if (tlFill) {
                tlFill.dataset.stageAnim = "1";
                master.set(tlFill, { scaleY: 0 }, 0);
                master.fromTo(tlFill, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: flowD * 0.9 }, flowStart);
              }
              if (tlTail) {
                tlTail.dataset.stageAnim = "1";
                master.set(tlTail, { scaleY: 0 }, 0);
                master.fromTo(tlTail, { scaleY: 0 }, { scaleY: 1, duration: flowD * 0.14 }, flowStart + flowD * 0.84);
              }
              if (linkLines.length) {
                linkLines.forEach((n) => {
                  n.dataset.stageAnim = "1";
                });
                master.fromTo(linkLines, { scaleY: 0 }, { scaleY: 1, stagger: 0.12, duration: flowD * 0.72 }, flowStart + flowD * 0.06);
              }
              if (sideItems.length) {
                sideItems.forEach((n) => {
                  n.dataset.stageAnim = "1";
                });
                master.fromTo(sideItems, { opacity: 0.25 }, { opacity: 1, stagger: 0.14, duration: flowD * 0.55 }, flowStart + flowD * 0.06);
              }
            }

            groupCursor += flowD;
            cursor = groupCursor;
          } else {
            if (cfg.autoFlow && flowTrack && sceneFlowVh[i] > 0) {
              flowTrack.dataset.stageAnim = "1";
              const flowD = vhDur(sceneFlowVh[i]);
              const flowStart = Math.max(groupCursor, lastLandedT);
              master.set(flowTrack, { y: 0 }, flowStart);
              master.fromTo(
                flowTrack,
                { y: 0 },
                {
                  y: () => -getFlowOverflow(flowTrack, currLayer),
                  ease: "power1.inOut",
                  duration: flowD,
                },
                flowStart,
              );
              groupCursor = flowStart + flowD;
            }
            // Non-flow scenes land at the settled state where Title + all groups are assembled
            navTargetTimes[i] = lastLandedT;
            cursor = Math.max(groupCursor, lastLandedT);
          }

          // Without internal flow the scene is complete as soon as its last piece lands
          holdTimes[i] = cfg.hasFlow || sceneFlowVh[i] > 0 ? cursor : navTargetTimes[i];
          if (i < activeScenes.length - 1) {
            const endHoldD = vhDur(endHoldVhBase);
            master.to({}, { duration: endHoldD }, cursor);
            cursor += endHoldD;
          }
        }

        master.addLabel(`scene-${cfg.id}`, navTargetTimes[i]);
        segments.push({
          startT: i === 1 ? exitStart + exitD * 0.84 : sceneStart,
          endT: cursor,
          activeIndex: i,
          backdropOpacity: 1,
        });
      }

      const totalT = Math.max(0.001, master.duration());
      let prevCurT = 0;
      let lastPausedTag = "";
      let lastLandedTag = "";

      const triggerMascotLandImpact = (mascotEl: HTMLElement) => {
        const pop = mascotEl.querySelector<HTMLElement>(".ac-pop");
        const seat = mascotEl.querySelector<HTMLElement>(".ac-seat > :first-child"); // not .ac-seat: clearProps would wipe its offset
        const puffs = mascotEl.querySelectorAll<HTMLElement>(".ac-smoke-puff");
        if (pop) {
          gsap.killTweensOf(pop);
          gsap.fromTo(
            pop,
            { scaleX: 1.14, scaleY: 0.85, transformOrigin: "50% 100%" },
            { scaleX: 1, scaleY: 1, duration: 0.42, ease: "elastic.out(1.1, 0.45)", clearProps: "transform" },
          );
        }
        if (seat) {
          gsap.killTweensOf(seat);
          gsap.fromTo(
            seat,
            { y: 7, scaleX: 1.16, scaleY: 0.84, transformOrigin: "50% 50%" },
            { y: 0, scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.5)", clearProps: "transform" },
          );
        }
        puffs.forEach((p, idx) => {
          const dx = Number(p.dataset.dx ?? 0);
          const dy = Number(p.dataset.dy ?? -18);
          const s = Number(p.dataset.s ?? 1.3);
          const r = Number(p.dataset.r ?? 0);
          gsap.killTweensOf(p);
          gsap
            .timeline({ delay: (idx % 2) * 0.025 })
            .fromTo(
              p,
              { x: 0, y: 0, scale: 0.35, opacity: 0, rotation: 0 },
              { x: dx * 0.35, y: dy * 0.35, scale: s * 0.85, opacity: 0.88, rotation: r * 0.4, duration: 0.14, ease: "power2.out" },
            )
            .to(p, {
              x: dx,
              y: dy,
              scale: s * 1.3,
              opacity: 0,
              rotation: r,
              duration: 0.54,
              ease: "power2.out",
            });
        });
      };

      const updateScheduleItems = () => {
        for (const ft of flowTracks) {
          if (!ft.isSchedule) continue;
          const tlFill = ft.el.querySelector<HTMLElement>(".tl-fill");
          if (!tlFill) continue;
          const fillRect = tlFill.getBoundingClientRect();
          const fillActive = fillRect.height > 2;
          ft.el.querySelectorAll<HTMLElement>(".tl-item").forEach((item) => {
            const diamond = item.querySelector<HTMLElement>(".tl-diamond");
            const dRect = (diamond ?? item).getBoundingClientRect();
            const diamondCenterY = dRect.top + dRect.height * 0.5;
            item.classList.toggle("is-active", fillActive && fillRect.bottom >= diamondCenterY);
          });
        }
      };

      const handleCrossings = (curT: number, dir: number) => {
        if (refreshing || isScrollLocked() || isSceneJumping()) {
          prevCurT = curT;
          return;
        }
        // Cloud smoke + land thud SFX whenever a falling mascot lands on its cloud
        for (const pt of mascotLandPoints) {
          if (dir > 0 && prevCurT < pt.time && curT >= pt.time) {
            if (lastLandedTag !== pt.tag) {
              lastLandedTag = pt.tag;
              triggerMascotLandImpact(pt.el);
              if (!isAnchorScrolling()) playMascotLandSound(); // links and the menu move silently
            }
          } else if (dir < 0 && prevCurT > pt.time && curT <= pt.time) {
            if (lastLandedTag === pt.tag) lastLandedTag = "";
            const puffs = pt.el.querySelectorAll<HTMLElement>(".ac-smoke-puff");
            gsap.killTweensOf(puffs);
            gsap.set(puffs, { opacity: 0, x: 0, y: 0, scale: 0.35 });
          }
        }
        if (!isAnchorScrolling()) {
          for (const pt of pausePoints) {
            const crossedDown = dir > 0 && prevCurT < pt.time && curT >= pt.time;
            const crossedUp = dir < 0 && prevCurT > pt.time && curT <= pt.time;
            if (crossedDown || crossedUp) {
              const tag = `${pt.tag}-${dir > 0 ? "d" : "u"}`;
              if (lastPausedTag !== tag) {
                lastPausedTag = tag;
                const lenis = getLenis();
                if (lenis) {
                  if (lerpTimer) clearTimeout(lerpTimer);
                  lenis.options.lerp = TUNING.softPauseLerp;
                  lerpTimer = setTimeout(() => {
                    lerpTimer = null;
                    const l = getLenis();
                    if (l) l.options.lerp = TUNING.baseLerp;
                  }, TUNING.softPauseMs);
                }
              }
              break;
            }
          }
        }
        prevCurT = curT;
      };

      const syncFrame = (progress: number, dir = 0) => {
        const curT = clamp01(progress) * totalT;
        let seg = segments[segments.length - 1];
        for (const s of segments) {
          if (curT <= s.endT + 1e-5) {
            seg = s;
            break;
          }
        }
        const heroSeg = segments[0];
        const heroEnd = heroSeg ? heroSeg.endT : 0;
        const exitLen = vhDur(exitVh);
        const bdOpacity = curT <= heroEnd ? 0 : clamp01((curT - heroEnd) / Math.max(0.0001, exitLen));

        const settledAtT = navTargetTimes[seg.activeIndex] ?? seg.startT;
        const nextFrame: SceneFrame = {
          activeIndex: seg.activeIndex,
          fromIndex: seg.activeIndex,
          toIndex: seg.activeIndex,
          transitionT: 0,
          backdropOpacity: bdOpacity,
          sceneSettled: curT >= settledAtT - 1e-4,
        };
        setActiveScene(nextFrame.activeIndex);
        emitSceneFrame(nextFrame);
        updateScheduleItems();
        if (dir !== 0) handleCrossings(curT, dir);
      };

      const computeTargets = () => {
        const maxScroll = Math.max(1, spacer.offsetHeight - window.innerHeight);
        setSceneTargets(
          activeScenes.map((cfg, idx) => ({
            id: cfg.id,
            navHref: cfg.navHref,
            holdScrollPx: Math.round((navTargetTimes[idx] / totalT) * maxScroll),
          })),
        );
      };

      tl = master;
      st = ScrollTrigger.create({
        trigger: spacer,
        start: "top top",
        end: "bottom bottom",
        animation: master,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => syncFrame(self.progress, self.direction),
        onRefresh: (self) => {
          computeTargets();
          syncFrame(self.progress, 0);
        },
      });

      getTransitions = () => {
        if (!st) return [];
        const { start, end } = st;
        const px = (t: number) => start + (t / totalT) * (end - start);
        return activeScenes.slice(1).map((_, k) => ({ hold: px(holdTimes[k]), from: px(sceneStartTimes[k + 1]), to: px(navTargetTimes[k + 1]) }));
      };

      computeTargets();
      syncFrame(st.progress, 0);
    };

    // Always ensure the page starts cleanly at Hero (scrollY = 0) on load/reload and after intro
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    getLenis()?.scrollTo(0, { immediate: true });
    buildTimeline();

    let lastWidth = window.innerWidth;
    let lastHeight = window.innerHeight;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        if (
          Math.abs(window.innerWidth - lastWidth) > 12 ||
          Math.abs(window.innerHeight - lastHeight) > (window.innerWidth < 768 ? 180 : 40)
        ) {
          lastWidth = window.innerWidth;
          lastHeight = window.innerHeight;
          buildTimeline();
          ScrollTrigger.refresh();
          armSettle();
        }
      }, 160);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      if (settleTimer) clearTimeout(settleTimer);
      offInput?.();
      offScroll?.();
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      restoreLerp();
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      ScrollTrigger.removeEventListener("refresh", onRefreshDone);
      st?.kill();
      tl?.kill();
    };
  }, [reduced, stageEnabled, introDone, sceneCount]);

  if (reduced) {
    return (
      <main>
        {scenes.map((s) => (
          <div key={s.config.id}>{s.node}</div>
        ))}
      </main>
    );
  }

  return (
    <>
      <main
        ref={stageRef}
        data-scene-stage
        className="sticky top-0 z-10 h-[100dvh] min-h-dvh w-full overflow-hidden"
        style={{ marginBottom: "-100dvh" }}
      >
        {scenes.map((scene, idx) => (
          <div
            key={scene.config.id}
            data-scene-layer={scene.config.id}
            data-scene-index={idx}
            style={{ zIndex: idx + 1 }}
            className="scene-layer absolute inset-0 h-full w-full overflow-hidden"
          >
            {scene.config.title && (
              <div
                data-scene-title-beat
                className="scene-title-beat pointer-events-none absolute inset-0 z-40 grid place-items-center px-5 text-center"
              >
                <div data-title-beat-haze className="scene-title-beat-haze absolute inset-0">
                  {/* Set past the screen edges by more than the drift and zoom, so no parchment shows underneath */}
                  <div data-title-parallax data-parallax-y="-28" className="scene-title-dunes absolute -inset-x-[3%] bottom-[calc(-28px-4%)]">
                    <ArtImage name="tharDunes" sizes="100vw" className="w-full" />
                  </div>
                  <div data-title-parallax data-parallax-x="-10" data-parallax-y="-32" className="scene-title-lotus scene-title-lotus-left absolute -bottom-8 left-0 w-[clamp(4.5rem,15vw,12rem)]">
                    <ArtImage name="lotusSpray" sizes="20vw" className="w-full" />
                  </div>
                  <div data-title-parallax data-parallax-x="10" data-parallax-y="-40" className="scene-title-lotus scene-title-lotus-right absolute -bottom-10 right-0 w-[clamp(4.5rem,15vw,12rem)]">
                    <ArtImage name="lotusBloom" sizes="20vw" className="w-full" />
                  </div>
                </div>
                <svg data-title-arch className="scene-title-arch absolute" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                  <path data-title-arch-path d="M 115 990 L 115 440 C 115 220 285 86 500 86" />
                  <path data-title-arch-path d="M 885 990 L 885 440 C 885 220 715 86 500 86" />
                </svg>
                <div className="scene-title-particles absolute inset-0" aria-hidden="true">
                  {makeTitleParticles(scene.config.title.titleId).map((particle, index) => (
                    <span
                      key={index}
                      data-title-particle
                      data-opacity={particle.opacity}
                      data-drift-x={particle.driftX}
                      data-drift-y={particle.driftY}
                      style={{
                        left: particle.left,
                        top: particle.top,
                        width: particle.size,
                        height: particle.size,
                        opacity: 0,
                      }}
                    />
                  ))}
                </div>
                <div className="scene-title-beat-card relative flex w-full flex-col items-center">
                  <div className="scene-title-divider" aria-hidden="true">
                    <span data-title-divider-line className="scene-title-divider-line" />
                    <span data-title-divider-motif className="scene-title-divider-motif">✦</span>
                    <span data-title-divider-line className="scene-title-divider-line" />
                  </div>
                  <h2
                    id={scene.config.title.titleId}
                    data-title-beat-text
                    className="scene-title-beat-text font-heading"
                  >
                    <span data-title-shimmer className="scene-title-shimmer" aria-hidden="true" />
                  </h2>
                  <div className="scene-title-divider scene-title-divider-bottom" aria-hidden="true">
                    <span data-title-divider-line className="scene-title-divider-line" />
                    <span data-title-divider-motif className="scene-title-divider-motif">✦</span>
                    <span data-title-divider-line className="scene-title-divider-line" />
                  </div>
                </div>
              </div>
            )}
            <div data-scene-content className="absolute inset-0 h-full w-full">
              {scene.node}
            </div>
          </div>
        ))}
      </main>
      <div
        ref={spacerRef}
        aria-hidden="true"
        className="pointer-events-none w-full"
      >
        {scenes.map((scene, index) => (
          <div
            key={scene.config.id}
            data-scene-scroll-wrapper={scene.config.id}
            style={{ height: `${getSceneScrollVh(scene.config, index, sceneCount, isMobile)}dvh` }}
          />
        ))}
        <div data-scene-scroll-end style={{ height: "100dvh" }} />
      </div>
    </>
  );
}
