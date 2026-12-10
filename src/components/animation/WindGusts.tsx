"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useIntroDone } from "@/hooks/useIntro";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

type DustGrain = {
  leftPct: number;
  topPct: number;
  sizePx: number;
  tone: string;
  blur?: boolean;
  dx: number;
  dy: number;
  delayFrac: number;
};

type GustConfig = {
  id: string;
  top: string;
  left: string;
  width: string;
  mainPath: string;
  echoPath: string;
  delay: number;
  duration: number;
  repeatDelay: number;
  driftX: number;
  driftY: number;
  peakOpacity: number;
  grains: DustGrain[];
};

const GUSTS: GustConfig[] = [
  {
    id: "upper",
    top: "15%",
    left: "6%",
    width: "clamp(250px, 38vw, 540px)",
    mainPath:
      "M 4 46 C 95 28, 195 22, 290 36 C 335 43, 378 30, 368 17 C 361 8, 344 13, 349 23 C 355 34, 405 32, 474 20",
    echoPath:
      "M 28 54 C 122 40, 215 34, 312 46 C 368 52, 422 42, 468 32",
    delay: 0.9,
    duration: 3.1,
    repeatDelay: 6.2,
    driftX: 145,
    driftY: -12,
    peakOpacity: 0.78,
    grains: [
      { leftPct: 12, topPct: 48, sizePx: 3, tone: "#9A5316", dx: 64, dy: -12, delayFrac: 0.04 },
      { leftPct: 24, topPct: 34, sizePx: 4.5, tone: "#C87A1F", blur: true, dx: 78, dy: 8, delayFrac: 0.1 },
      { leftPct: 33, topPct: 58, sizePx: 2.5, tone: "#7F4010", dx: 56, dy: -14, delayFrac: 0.14 },
      { leftPct: 45, topPct: 28, sizePx: 4, tone: "#D58B13", blur: true, dx: 88, dy: 10, delayFrac: 0.18 },
      { leftPct: 56, topPct: 46, sizePx: 3, tone: "#B95631", dx: 70, dy: -9, delayFrac: 0.24 },
      { leftPct: 68, topPct: 32, sizePx: 5, tone: "#D89A2B", blur: true, dx: 96, dy: 12, delayFrac: 0.28 },
      { leftPct: 77, topPct: 54, sizePx: 2.5, tone: "#8C4814", dx: 62, dy: -10, delayFrac: 0.34 },
      { leftPct: 86, topPct: 38, sizePx: 3.5, tone: "#C4771D", dx: 80, dy: 6, delayFrac: 0.38 },
    ],
  },
  {
    id: "mid",
    top: "43%",
    left: "24%",
    width: "clamp(260px, 42vw, 580px)",
    mainPath:
      "M 6 30 C 110 46, 220 44, 332 25 C 378 17, 415 26, 408 38 C 402 47, 386 44, 390 34 C 396 22, 438 22, 492 31",
    echoPath:
      "M 36 18 C 144 30, 248 28, 360 15 C 406 10, 446 14, 482 22",
    delay: 4.5,
    duration: 3.3,
    repeatDelay: 7.8,
    driftX: 160,
    driftY: 10,
    peakOpacity: 0.74,
    grains: [
      { leftPct: 10, topPct: 38, sizePx: 3.5, tone: "#A35A1A", blur: true, dx: 72, dy: 12, delayFrac: 0.05 },
      { leftPct: 21, topPct: 55, sizePx: 2.5, tone: "#7C3D0E", dx: 58, dy: -8, delayFrac: 0.11 },
      { leftPct: 36, topPct: 44, sizePx: 4.5, tone: "#D58B13", blur: true, dx: 92, dy: 14, delayFrac: 0.16 },
      { leftPct: 47, topPct: 26, sizePx: 3, tone: "#B95631", dx: 68, dy: -11, delayFrac: 0.22 },
      { leftPct: 58, topPct: 52, sizePx: 4, tone: "#9A5316", blur: true, dx: 84, dy: 9, delayFrac: 0.27 },
      { leftPct: 69, topPct: 36, sizePx: 2.5, tone: "#7F4010", dx: 64, dy: -12, delayFrac: 0.33 },
      { leftPct: 79, topPct: 48, sizePx: 5, tone: "#E0A432", blur: true, dx: 98, dy: 10, delayFrac: 0.37 },
      { leftPct: 89, topPct: 30, sizePx: 3, tone: "#B6681B", dx: 74, dy: -7, delayFrac: 0.42 },
    ],
  },
  {
    id: "lower",
    top: "66%",
    left: "10%",
    width: "clamp(230px, 36vw, 500px)",
    mainPath:
      "M 4 36 C 85 20, 175 24, 265 40 C 312 48, 355 42, 398 28 C 425 19, 452 21, 476 26",
    echoPath:
      "M 24 48 C 110 34, 198 38, 286 52 C 336 58, 392 48, 456 38",
    delay: 8.1,
    duration: 2.9,
    repeatDelay: 8.9,
    driftX: 130,
    driftY: -8,
    peakOpacity: 0.72,
    grains: [
      { leftPct: 14, topPct: 42, sizePx: 3, tone: "#8F4A15", dx: 62, dy: -10, delayFrac: 0.04 },
      { leftPct: 26, topPct: 56, sizePx: 4.5, tone: "#CC8221", blur: true, dx: 82, dy: 11, delayFrac: 0.12 },
      { leftPct: 39, topPct: 32, sizePx: 2.5, tone: "#7C3D0E", dx: 56, dy: -12, delayFrac: 0.17 },
      { leftPct: 51, topPct: 48, sizePx: 4, tone: "#D58B13", blur: true, dx: 86, dy: 8, delayFrac: 0.23 },
      { leftPct: 62, topPct: 36, sizePx: 3, tone: "#B95631", dx: 70, dy: -9, delayFrac: 0.29 },
      { leftPct: 74, topPct: 54, sizePx: 4.5, tone: "#9E5718", blur: true, dx: 90, dy: 12, delayFrac: 0.35 },
      { leftPct: 85, topPct: 40, sizePx: 3, tone: "#BA6E1E", dx: 66, dy: -8, delayFrac: 0.4 },
    ],
  },
];

/**
 * Intermittent desert breeze + sand dust overlay for the parchment background.
 * Each gust weaves across the air with little drifting dust grains, fades out cleanly,
 * and rests calmly several seconds before the next gust arrives.
 */
export function WindGusts() {
  const root = useRef<HTMLDivElement>(null);
  const done = useIntroDone();
  const uid = useId().replace(/:/g, "");

  useGSAP(
    () => {
      if (!done || !root.current || prefersReducedMotion()) return;

      GUSTS.forEach((gust) => {
        const wrap = root.current?.querySelector<HTMLElement>(`[data-gust="${gust.id}"]`);
        const mainPath = wrap?.querySelector<SVGPathElement>(".wind-path-main");
        const echoPath = wrap?.querySelector<SVGPathElement>(".wind-path-echo");
        const haze = wrap?.querySelector<HTMLElement>(".wind-haze");
        const motes = wrap ? Array.from(wrap.querySelectorAll<HTMLElement>(".wind-mote")) : [];
        if (!wrap || !mainPath) return;

        gsap.set(wrap, { opacity: 0, x: -42, y: 0 });
        gsap.set(mainPath, { strokeDasharray: "38 140", strokeDashoffset: 40 });
        if (echoPath) gsap.set(echoPath, { strokeDasharray: "28 140", strokeDashoffset: 32 });
        if (haze) gsap.set(haze, { opacity: 0, x: -20 });
        gsap.set(motes, { opacity: 0, x: 0, y: 0, scale: 0.65 });

        const tl = gsap.timeline({
          repeat: -1,
          delay: gust.delay,
          repeatDelay: gust.repeatDelay,
        });

        tl.fromTo(
          wrap,
          { x: -42, y: 0 },
          { x: gust.driftX, y: gust.driftY, duration: gust.duration, ease: "sine.inOut" },
          0,
        )
          .fromTo(
            mainPath,
            { strokeDashoffset: 40 },
            { strokeDashoffset: -108, duration: gust.duration, ease: "sine.inOut" },
            0,
          )
          .fromTo(
            wrap,
            { opacity: 0 },
            { opacity: gust.peakOpacity, duration: gust.duration * 0.25, ease: "power1.out" },
            0,
          )
          .to(wrap, { opacity: 0, duration: gust.duration * 0.34, ease: "power1.in" }, gust.duration * 0.66);

        if (echoPath) {
          tl.fromTo(
            echoPath,
            { strokeDashoffset: 32 },
            { strokeDashoffset: -110, duration: gust.duration * 0.92, ease: "sine.inOut" },
            0.12,
          );
        }

        if (haze) {
          tl.fromTo(
            haze,
            { x: -24, opacity: 0 },
            { x: 48, opacity: 0.32, duration: gust.duration * 0.42, ease: "sine.out" },
            0.15,
          ).to(haze, { x: 96, opacity: 0, duration: gust.duration * 0.45, ease: "sine.in" }, gust.duration * 0.52);
        }

        motes.forEach((m, idx) => {
          const grain = gust.grains[idx];
          if (!grain) return;
          const tOffset = grain.delayFrac * gust.duration * 0.65;
          const mDur = Math.max(1.4, gust.duration * 0.72);
          tl.fromTo(
            m,
            { x: -14, y: 0, scale: 0.65 },
            {
              x: grain.dx,
              y: grain.dy,
              scale: 1.08,
              duration: mDur,
              ease: "sine.inOut",
            },
            tOffset,
          )
            .fromTo(m, { opacity: 0 }, { opacity: 0.78, duration: mDur * 0.28, ease: "power1.out" }, tOffset)
            .to(m, { opacity: 0, duration: mDur * 0.4, ease: "power1.in" }, tOffset + mDur * 0.6);
        });
      });
    },
    { scope: root, dependencies: [done] },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
    >
      {GUSTS.map((gust) => (
        <div
          key={gust.id}
          data-gust={gust.id}
          className="absolute will-change-transform"
          style={{ top: gust.top, left: gust.left, width: gust.width, opacity: 0 }}
        >
          {/* Faint drifting desert sand haze behind the breeze */}
          <span
            className="wind-haze pointer-events-none absolute inset-y-1 left-[8%] right-[12%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(213,139,19,0.22)_0%,rgba(232,188,108,0.1)_48%,transparent_75%)] blur-md"
            style={{ opacity: 0 }}
          />

          <svg viewBox="0 0 480 64" fill="none" className="relative h-auto w-full overflow-visible">
            <defs>
              <linearGradient id={`wind-${uid}-${gust.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9A5316" stopOpacity="0" />
                <stop offset="22%" stopColor="#9A5316" stopOpacity="0.62" />
                <stop offset="62%" stopColor="#C4771D" stopOpacity="0.72" />
                <stop offset="86%" stopColor="#D58B13" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#D58B13" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`wind-echo-${uid}-${gust.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#B95631" stopOpacity="0" />
                <stop offset="30%" stopColor="#B66B20" stopOpacity="0.42" />
                <stop offset="72%" stopColor="#E6B245" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#FFF7DC" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={gust.mainPath}
              pathLength={100}
              stroke={`url(#wind-${uid}-${gust.id})`}
              strokeWidth="2.5"
              strokeLinecap="round"
              className="wind-path-main"
            />
            <path
              d={gust.echoPath}
              pathLength={100}
              stroke={`url(#wind-echo-${uid}-${gust.id})`}
              strokeWidth="1.4"
              strokeLinecap="round"
              className="wind-path-echo"
            />
          </svg>

          {gust.grains.map((g, idx) => (
            <span
              key={idx}
              className={`wind-mote absolute rounded-full ${g.blur ? "blur-[0.6px]" : ""}`}
              style={{
                left: `${g.leftPct}%`,
                top: `${g.topPct}%`,
                width: `${g.sizePx}px`,
                height: `${g.sizePx}px`,
                backgroundColor: g.tone,
                opacity: 0,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
