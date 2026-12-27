"use client";

import { useEffect, useRef, useState } from "react";
import { titleArt } from "@/data/title";
import { lockScroll } from "@/lib/scroll";
import { initSoundUnlock, preloadAllAudio } from "@/lib/sound";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Full-screen liquid-fill loader: fills the "IEDC BOOTCAMP" title silhouette
 * from 0% -> 100% with rippling golden-yellow liquid and a crisp percentage subscript,
 * holding back scroll & keeping the landing viewport on Hero during initial load / reload.
 */
export function ScreenLoader() {
  const [pct, setPct] = useState(0);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    // Hidden by CSS before first paint on reloads (see introBootScript), so there is nothing to run
    if (document.documentElement.classList.contains("revisit")) return;

    if (prefersReducedMotion()) {
      const doneTimer = setTimeout(() => {
        setPct(100);
        setFading(true);
        setTimeout(() => setGone(true), 250);
      }, 150);
      return () => clearTimeout(doneTimer);
    }

    lockScroll(true, "screen-loader");
    initSoundUnlock();
    preloadAllAudio();

    const startTime = performance.now();
    const minDuration = 1150;
    let docLoaded = document.readyState === "complete";
    let fontsReady = false;
    let current = 0;

    const onLoad = () => {
      docLoaded = true;
    };
    window.addEventListener("load", onLoad, { once: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
      });
    } else {
      fontsReady = true;
    }

    const finishTimerRefs: ReturnType<typeof setTimeout>[] = [];

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const introReady =
        document.documentElement.dataset.intro === "skip" ||
        document.documentElement.dataset.intro === "done" ||
        Boolean(document.getElementById("intro-root")?.hasAttribute("data-ready")) ||
        elapsed > 2600;

      const timeRatio = Math.min(1, elapsed / minDuration);
      const ready = docLoaded && fontsReady && introReady && elapsed >= minDuration;
      const ceiling = ready ? 100 : Math.min(92, timeRatio * 88 + (docLoaded ? 6 : 0));

      current += (ceiling - current) * (ready ? 0.22 : 0.12);
      if (ready && 100 - current < 0.6) current = 100;

      setPct(Math.round(current));

      if (current < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        window.scrollTo(0, 0);
        const t1 = setTimeout(() => {
          setFading(true);
          lockScroll(false, "screen-loader");
          const t2 = setTimeout(() => setGone(true), 520);
          finishTimerRefs.push(t2);
        }, 160);
        finishTimerRefs.push(t1);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("load", onLoad);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      finishTimerRefs.forEach(clearTimeout);
      lockScroll(false, "screen-loader");
    };
  }, []);

  if (gone) return null;

  const maskStyle = {
    WebkitMaskImage: `url(${titleArt.src})`,
    maskImage: `url(${titleArt.src})`,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  } as const;

  return (
    <div
      id="screen-loader"
      role="status"
      aria-live="polite"
      aria-label={`Loading page: ${pct}%`}
      className={cn(
        "bg-parchment fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden px-5 transition-opacity duration-500 ease-out",
        fading && "pointer-events-none opacity-0",
      )}
    >
      <div aria-hidden="true" className="pattern-jaali pointer-events-none absolute inset-0 opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,244,205,0.92)_0%,rgba(248,229,191,0.4)_52%,transparent_80%)]"
      />

      <div className="relative flex flex-wrap items-end justify-center gap-x-2.5 gap-y-2 sm:flex-nowrap sm:gap-x-4">
        {/* Title silhouette with rising golden-yellow wave liquid inside */}
        <div
          className="relative w-[min(78vw,460px)] shrink-0"
          style={{ aspectRatio: `${titleArt.width} / ${titleArt.height}` }}
        >
          {/* Faint engraved silhouette underneath */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={titleArt.src}
            alt={titleArt.alt}
            width={titleArt.width}
            height={titleArt.height}
            draggable={false}
            className="h-full w-full select-none opacity-20 brightness-75 contrast-125 grayscale"
          />

          {/* Liquid mask clipped tightly to the IEDC BOOTCAMP artwork */}
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={maskStyle}>
            <div
              className="absolute inset-x-0 bottom-0 transition-[height] duration-75 ease-linear"
              style={{ height: `${pct}%` }}
            >
              {/* Solid molten yellow-gold liquid column */}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#FFE869_0%,#F9B900_42%,#D58B13_100%)] shadow-[inset_0_0_24px_rgba(255,248,195,0.65)]" />
              {/* Rippling wave surface on top of the rising liquid */}
              <svg
                viewBox="0 0 240 24"
                preserveAspectRatio="none"
                className="animate-liquid-wave pointer-events-none absolute -top-3.5 left-0 h-4 w-[200%] sm:-top-5 sm:h-6"
              >
                <defs>
                  <linearGradient id="loaderLiquidGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFF5B2" />
                    <stop offset="55%" stopColor="#FFE054" />
                    <stop offset="100%" stopColor="#F9B900" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 12 Q 15 2, 30 12 T 60 12 T 90 12 T 120 12 T 150 12 T 180 12 T 210 12 T 240 12 L 240 24 L 0 24 Z"
                  fill="url(#loaderLiquidGrad)"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Subscript percentage indicator */}
        <sub
          aria-hidden="true"
          className="bottom-0 mb-1 flex items-baseline font-display text-2xl leading-none tracking-tight text-maroon tabular-nums drop-shadow-[0_2px_6px_rgba(249,185,0,0.35)] sm:mb-2 sm:text-4xl"
        >
          <span>{pct}</span>
          <span className="ml-0.5 font-accent text-sm font-bold text-terracotta sm:text-lg">%</span>
        </sub>
      </div>

      <p className="relative mt-6 font-accent text-[0.68rem] font-bold tracking-[0.46em] text-maroon/80 uppercase sm:mt-8 sm:text-xs">
        Preparing The Court
      </p>
    </div>
  );
}
