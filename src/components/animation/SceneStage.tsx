"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import {
  SCENES,
  TUNING,
  getDirectionalOffset,
  getSceneScrollVh,
  type RevealDirection,
  type SceneConfig,
  type TitleRevealConfig,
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
import { getLenis, isAnchorScrolling, isScrollLocked, setAnchorScrolling } from "@/lib/scroll";
import { playMascotLandSound } from "@/lib/sound";
import { restoreSplitTitle, splitTitleIntoLines } from "@/lib/titleSplit";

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
  cfg: TitleRevealConfig;
  titleEl: HTMLElement;
  eyebrowEl: HTMLElement | null;
  finalTracking: string;
  isPillEyebrow: boolean;
  dividerEl: HTMLElement | null;
  drawPaths: { el: SVGGeometryElement; len: number }[];
  units: HTMLElement[];
  shine: HTMLElement | null;
  sliceVh: number;
  unitStagger: number;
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

function resolveSceneTitle(layer: HTMLElement, cfg: SceneConfig, mobile: boolean): ResolvedTitle | null {
  if (!cfg.title) return null;
  const titleEl = layer.querySelector<HTMLElement>(cfg.title.titleSelector);
  if (!titleEl) return null;

  const eyebrowEl = cfg.title.eyebrowSelector
    ? layer.querySelector<HTMLElement>(cfg.title.eyebrowSelector)
    : null;
  const dividerEl = cfg.title.dividerSelector
    ? layer.querySelector<HTMLElement>(cfg.title.dividerSelector)
    : null;

  const finalTracking = eyebrowEl ? window.getComputedStyle(eyebrowEl).letterSpacing : "";
  const isPillEyebrow = eyebrowEl?.classList.contains("reg-badge") ?? false;
  const mode = mobile ? TUNING.mobileTitleMode : (cfg.title.mode ?? TUNING.titleMode);
  const { units, shine } = splitTitleIntoLines(titleEl, mode);

  const drawPaths = dividerEl
    ? Array.from(dividerEl.querySelectorAll<SVGGeometryElement>("[data-draw]")).map((p) => ({
        el: p,
        len: p.getTotalLength?.() ?? 400,
      }))
    : [];

  titleEl.dataset.stageAnim = "1";
  if (eyebrowEl) eyebrowEl.dataset.stageAnim = "1";
  if (dividerEl) dividerEl.dataset.stageAnim = "1";
  if (shine) shine.dataset.stageAnim = "1";
  units.forEach((u) => {
    u.dataset.stageAnim = "1";
  });
  drawPaths.forEach((d) => {
    (d.el as unknown as HTMLElement).dataset.stageAnim = "1";
  });

  return {
    cfg: cfg.title,
    titleEl,
    eyebrowEl,
    finalTracking,
    isPillEyebrow,
    dividerEl,
    drawPaths,
    units,
    shine,
    sliceVh: mobile
      ? (cfg.title.mobileSliceVh ?? TUNING.mobileTitleSlice)
      : (cfg.title.sliceVh ?? TUNING.titleSlice),
    unitStagger: mobile
      ? (cfg.title.mobileStagger ?? TUNING.titleWordStagger)
      : (cfg.title.stagger ?? TUNING.titleCharStagger),
  };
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
 * Fixed 100dvh viewport stage with one z-stacked layer per section and a single
 * master scrubbed GSAP ScrollTrigger timeline driven by an invisible spacer.
 * Each scene leads with a scrubbed Title-First Reveal (eyebrow -> line/char rise + shine -> divider draw),
 * then sequentially reveals small groups, holds comfortably for ~2 scrolls before exit,
 * and exits the Title LAST before the next scene's title begins.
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

  const initialTotalVh = scenes.reduce(
    (sum, { config }, idx) => sum + getSceneScrollVh(config, idx, sceneCount, isMobile),
    0,
  );

  // Cancel anchor suppression if user takes manual wheel/touch control
  useEffect(() => {
    const lenis = getLenis();
    if (!lenis) return;
    return lenis.on("virtual-scroll", () => {
      if (isAnchorScrolling()) setAnchorScrolling(false);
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

      // Clear previously animated stage nodes & restore original headings before re-measuring wraps
      layers.forEach((layer, i) => {
        if (!layer) return;
        const cfg = activeScenes[i];
        gsap.set(layer, { clearProps: "transform,opacity,visibility,filter,clipPath,pointerEvents" });
        if (cfg.title) {
          const titleEl = layer.querySelector<HTMLElement>(cfg.title.titleSelector);
          if (titleEl) restoreSplitTitle(titleEl);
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
        idx > 0 && layers[idx] ? resolveSceneTitle(layers[idx]!, cfg, mobile) : null,
      );
      const sceneGroups = activeScenes.map((cfg, idx) =>
        layers[idx] ? resolveSceneGroups(layers[idx]!, cfg, mobile) : [],
      );
      sceneGroups.forEach((groups) =>
        groups.forEach((g) =>
          g.pieces.forEach((p) => {
            p.el.dataset.stageAnim = "1";
          }),
        ),
      );

      // Sync spacer height to exact Title slice + groups + flow + 2-scroll end hold + exit
      const totalVh = activeScenes.reduce((sum, cfg, idx) => {
        const hasNext = idx < activeScenes.length - 1;
        const hasExit = hasNext ? exitVh : 0;
        if (idx === 0) return sum + (mobile ? TUNING.mobileHomeHoldVh : TUNING.homeHoldVh) + hasExit;
        const titleVh = sceneTitles[idx]?.sliceVh ?? 0;
        const gSum = sceneGroups[idx].reduce((a, g) => a + g.weight, 0) * perGroupVh;
        const fVh = cfg.hasFlow ? (mobile ? TUNING.mobileScheduleFlowVh : TUNING.scheduleFlowVh) : 0;
        const endHold = hasNext ? endHoldVhBase : 0;
        return sum + Math.round(titleVh + gSum + fVh + endHold + hasExit);
      }, 0);
      spacer.style.height = `${totalVh + 100}vh`;

      const master = gsap.timeline({ defaults: { ease: "none" } });
      const segments: Segment[] = [];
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
          const prevTitle = sceneTitles[i - 1];
          const prevGroups = sceneGroups[i - 1];
          const isPrevSilk = prevCfg.id === "register" || prevCfg.id === "footer";
          const isHeroToAbout = prevCfg.id === "home" && cfg.id === "about";

          const bodyExitSpan = prevTitle ? exitD * 0.58 : exitD;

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

          // Title Block leaves LAST: divider & eyebrow out, then chars drop out mask in reverse
          if (prevTitle) {
            const tExitStart = exitStart + exitD * 0.44;
            const tExitD = exitD * 0.52;
            if (prevTitle.dividerEl) {
              master.to(
                prevTitle.dividerEl,
                { scaleX: 0, opacity: 0, duration: tExitD * 0.35, ease: "power2.in" },
                tExitStart,
              );
            }
            if (prevTitle.eyebrowEl) {
              master.to(
                prevTitle.eyebrowEl,
                { clipPath: "inset(0% 0% 0% 100%)", opacity: 0, duration: tExitD * 0.35, ease: "power2.in" },
                tExitStart + tExitD * 0.08,
              );
            }
            if (prevTitle.units.length > 0) {
              const count = prevTitle.units.length;
              const maxSpan = tExitD * 0.42;
              const uStagger = count > 1 ? Math.min(prevTitle.unitStagger * 0.65, maxSpan / (count - 1)) : 0;
              const uDur = Math.max(0.06, tExitD * 0.8 - uStagger * Math.max(0, count - 1));
              master.to(
                prevTitle.units,
                {
                  yPercent: -110,
                  rotation: -3,
                  opacity: 0,
                  ease: "power2.in",
                  duration: uDur,
                  stagger: { each: uStagger, from: "end" },
                },
                tExitStart + tExitD * 0.16,
              );
            }
          }

          if (isPrevSilk || isHeroToAbout) {
            master.to(prevLayer, { autoAlpha: 0, duration: exitD * 0.22, ease: "power1.in" }, exitStart + exitD * 0.78);
          } else {
            master.to(prevLayer, { autoAlpha: 0, duration: exitD * 0.16, ease: "power1.in" }, exitStart + exitD * 0.84);
          }
          master.set(prevLayer, { autoAlpha: 0, pointerEvents: "none" }, exitStart + exitD);

          // About shares Hero's desert cleanly during final handoff without overlapping Hero foreground
          if (isHeroToAbout && currLayer) {
            master.set(currLayer, { opacity: 0, visibility: "visible", pointerEvents: "auto" }, exitStart + exitD * 0.84);
            master.to(currLayer, { autoAlpha: 1, duration: exitD * 0.16, ease: "power1.out" }, exitStart + exitD * 0.84);
          }
        }

        cursor = exitStart + exitD;

        /* ---------- 2. TITLE-FIRST REVEAL + SEQUENTIAL GROUPS of scene i ---------- */
        const sceneStart = cursor;
        if (currLayer) {
          if (!(cfg.id === "about" && activeScenes[i - 1]?.id === "home")) {
            if (isSilk) {
              master.set(currLayer, { opacity: 0, visibility: "visible", pointerEvents: "auto" }, sceneStart);
              master.to(currLayer, { autoAlpha: 1, duration: Math.min(0.18, exitD * 0.45), ease: "power1.out" }, sceneStart);
            } else {
              master.set(currLayer, { autoAlpha: 1, pointerEvents: "auto" }, sceneStart);
            }
          }

          // Initialize Title Block & body pieces at t = 0
          let groupCursor = sceneStart;
          if (currTitle) {
            const initTracking = currTitle.isPillEyebrow ? "0.38em" : "0.62em";
            if (currTitle.eyebrowEl) {
              master.set(
                currTitle.eyebrowEl,
                { letterSpacing: initTracking, clipPath: "inset(0% 100% 0% 0%)", opacity: 0 },
                0,
              );
            }
            if (currTitle.units.length > 0) {
              master.set(
                currTitle.units,
                {
                  yPercent: 110,
                  rotation: 4,
                  opacity: 0,
                  filter: mobile ? "none" : "blur(4px)",
                  transformOrigin: "50% 85%",
                },
                0,
              );
            }
            if (currTitle.shine) {
              master.set(currTitle.shine, { opacity: 0, backgroundPosition: "135% 0" }, 0);
            }
            if (currTitle.dividerEl) {
              master.set(currTitle.dividerEl, { scaleX: 0, opacity: 0, transformOrigin: "50% 50%" }, 0);
            }
            currTitle.drawPaths.forEach(({ el: pEl, len }) => {
              master.set(pEl, { strokeDasharray: len, strokeDashoffset: len }, 0);
            });

            // 0-70% reveal, 70-100% hold before any other group starts
            const titleSliceD = vhDur(currTitle.sliceVh);
            const revealD = titleSliceD * TUNING.titleRevealShare;

            if (currTitle.eyebrowEl) {
              master.fromTo(
                currTitle.eyebrowEl,
                { letterSpacing: initTracking, clipPath: "inset(0% 100% 0% 0%)", opacity: 0 },
                {
                  letterSpacing: currTitle.finalTracking || "0.3em",
                  clipPath: "inset(0% 0% 0% 0%)",
                  opacity: 1,
                  ease: "power3.out",
                  duration: revealD * 0.28,
                  immediateRender: false,
                },
                sceneStart,
              );
            }

            if (currTitle.units.length > 0) {
              const count = currTitle.units.length;
              const charsWindowD = revealD * 0.58;
              const actualStagger = count > 1 ? Math.min(currTitle.unitStagger, (charsWindowD * 0.65) / (count - 1)) : 0;
              const unitDur = Math.max(0.08, charsWindowD - actualStagger * Math.max(0, count - 1));
              master.fromTo(
                currTitle.units,
                { yPercent: 110, rotation: 4, opacity: 0, filter: mobile ? "none" : "blur(4px)" },
                {
                  yPercent: 0,
                  rotation: 0,
                  opacity: 1,
                  filter: "blur(0px)",
                  ease: "power4.out",
                  duration: unitDur,
                  stagger: actualStagger,
                  immediateRender: false,
                },
                sceneStart + revealD * 0.14,
              );
            }

            if (currTitle.shine) {
              master.fromTo(
                currTitle.shine,
                { opacity: 0, backgroundPosition: "135% 0" },
                { opacity: 0.72, duration: revealD * 0.08, immediateRender: false },
                sceneStart + revealD * 0.62,
              );
              master.to(
                currTitle.shine,
                { backgroundPosition: "-35% 0", duration: revealD * 0.28, ease: "power2.inOut" },
                sceneStart + revealD * 0.62,
              );
              master.to(
                currTitle.shine,
                { opacity: 0, duration: revealD * 0.08 },
                sceneStart + revealD * 0.86,
              );
            }

            if (currTitle.dividerEl) {
              master.fromTo(
                currTitle.dividerEl,
                { scaleX: 0, opacity: 0 },
                { scaleX: 1, opacity: 1, ease: "power3.out", duration: revealD * 0.22, immediateRender: false },
                sceneStart + revealD * 0.66,
              );
            }
            if (currTitle.drawPaths.length > 0) {
              const pathEls = currTitle.drawPaths.map((d) => d.el);
              master.to(
                pathEls,
                {
                  strokeDashoffset: 0,
                  duration: revealD * 0.28,
                  ease: "power2.inOut",
                  stagger: 0.015,
                },
                sceneStart + revealD * 0.7,
              );
            }

            pausePoints.push({ time: sceneStart + revealD, tag: `${cfg.id}-title` });
            groupCursor = sceneStart + titleSliceD;
          }

          for (const g of groups) {
            for (const piece of g.pieces) {
              master.set(piece.el, { x: piece.offsetX, y: piece.offsetY, opacity: 0 }, 0);
            }
          }

          let lastLandedT = groupCursor;

          groups.forEach((group, gIdx) => {
            const sliceD = vhDur(group.weight * perGroupVh);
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

            lastLandedT = groupCursor + arriveD;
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
            if (cfg.autoFlow && flowTrack && groups.length > 0) {
              // Pan gently across groups only if section content exceeds the 100dvh viewport
              flowTrack.dataset.stageAnim = "1";
              master.set(flowTrack, { y: 0 }, 0);
              const titleDoneT = currTitle ? sceneStart + vhDur(currTitle.sliceVh) : sceneStart;
              const panD = Math.max(0.1, groupCursor - titleDoneT);
              master.fromTo(
                flowTrack,
                { y: 0 },
                {
                  y: () => {
                    const container = flowTrack.parentElement ?? currLayer;
                    const cs = window.getComputedStyle(container);
                    const padV = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
                    const avail = Math.max(200, (container.clientHeight || window.innerHeight) - padV);
                    const over = flowTrack.scrollHeight - avail;
                    return over > 8 ? -(over + 24) : 0;
                  },
                  ease: "power1.inOut",
                  duration: panD,
                },
                titleDoneT,
              );
            }
            // Non-flow scenes land at the settled state where Title + all groups are assembled
            navTargetTimes[i] = lastLandedT;
            cursor = groupCursor;
          }

          // Extra ~2-scroll dwell time so the completed scene settles before EXIT starts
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
        const seat = mascotEl.querySelector<HTMLElement>(".ac-seat");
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
        if (refreshing || isScrollLocked()) {
          prevCurT = curT;
          return;
        }
        // Cloud smoke + land thud SFX whenever a falling mascot lands on its cloud
        for (const pt of mascotLandPoints) {
          if (dir > 0 && prevCurT < pt.time && curT >= pt.time) {
            if (lastLandedTag !== pt.tag) {
              lastLandedTag = pt.tag;
              triggerMascotLandImpact(pt.el);
              playMascotLandSound();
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

      computeTargets();
      syncFrame(st.progress, 0);
    };

    // Always ensure the page starts cleanly at Hero (scrollY = 0) on load/reload and after intro
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    getLenis()?.scrollTo(0, { immediate: true });
    buildTimeline();
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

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
        }
      }, 160);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      if (resizeTimer) clearTimeout(resizeTimer);
      restoreLerp();
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      ScrollTrigger.removeEventListener("refresh", onRefreshDone);
      st?.kill();
      tl?.kill();
      // Restore original heading markup on unmount / reduced-motion switch
      layers.forEach((layer, i) => {
        const titleCfg = activeScenes[i]?.title;
        if (layer && titleCfg) {
          const titleEl = layer.querySelector<HTMLElement>(titleCfg.titleSelector);
          if (titleEl) restoreSplitTitle(titleEl);
        }
      });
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
      <main ref={stageRef} className="fixed inset-0 z-10 h-[100dvh] w-full overflow-hidden">
        {scenes.map((scene, idx) => (
          <div
            key={scene.config.id}
            data-scene-layer={scene.config.id}
            data-scene-index={idx}
            style={{ zIndex: idx + 1 }}
            className="scene-layer absolute inset-0 h-full w-full overflow-hidden"
          >
            {scene.node}
          </div>
        ))}
      </main>
      <div
        ref={spacerRef}
        aria-hidden="true"
        className="pointer-events-none w-full"
        style={{ height: `${initialTotalVh + 100}vh` }}
      />
    </>
  );
}
