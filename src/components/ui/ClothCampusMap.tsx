"use client";

import { useId, useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { artwork } from "@/data/artwork";

/**
 * Generates a fine, organically tattered cloth deckle-edge SVG path in normalized [0..1]
 * objectBoundingBox coordinates so the map has frayed, aged linen edges without clipping borders.
 */
function buildRoughClothEdgePath(): string {
  const pts: string[] = [];
  const step = 0.02;

  // Helper deterministic jitter inside [0.003..0.011]
  const wobble = (idx: number, seed: number) => {
    const a = Math.sin(idx * 12.9898 + seed * 78.233) * 43758.5453;
    const frac = a - Math.floor(a);
    return 0.003 + frac * 0.008;
  };

  // Top edge (left -> right)
  for (let i = 0; i <= 50; i++) {
    const x = Number((i * step).toFixed(4));
    const y = Number(wobble(i, 1).toFixed(4));
    pts.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
  }
  // Right edge (top -> bottom)
  for (let i = 1; i <= 32; i++) {
    const y = Number((i / 32).toFixed(4));
    const x = Number((1 - wobble(i, 2)).toFixed(4));
    pts.push(`L ${x} ${y}`);
  }
  // Bottom edge (right -> left)
  for (let i = 49; i >= 0; i--) {
    const x = Number((i * step).toFixed(4));
    const y = Number((1 - wobble(i, 3)).toFixed(4));
    pts.push(`L ${x} ${y}`);
  }
  // Left edge (bottom -> top)
  for (let i = 31; i >= 1; i--) {
    const y = Number((i / 32).toFixed(4));
    const x = Number(wobble(i, 4).toFixed(4));
    pts.push(`L ${x} ${y}`);
  }
  pts.push("Z");
  return pts.join(" ");
}

const ROUGH_EDGE_PATH = buildRoughClothEdgePath();

/**
 * Old, weathered linen campus map with fabric grain, fold creases, frayed edges,
 * soft drop shadow, and a cloth-billowing breeze ripple + shifting fold light on hover.
 */
export function ClothCampusMap() {
  const hostRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const offsetRef = useRef<SVGFEOffsetElement>(null);
  const billowLightRef = useRef<HTMLDivElement>(null);
  const billowShadeRef = useRef<HTMLDivElement>(null);
  const specularRef = useRef<HTMLDivElement>(null);

  const uid = useId().replace(/:/g, "");
  const clipId = `cloth-edge-${uid}`;
  const filterId = `cloth-ripple-${uid}`;
  const weaveId = `cloth-grain-${uid}`;

  useGSAP(
    () => {
      const host = hostRef.current;
      const sheet = sheetRef.current;
      const disp = dispRef.current;
      const offset = offsetRef.current;
      const light = billowLightRef.current;
      const shade = billowShadeRef.current;
      const spec = specularRef.current;
      if (!host || !sheet || prefersReducedMotion()) return;

      const waveProxy = { scale: 0, dx: 0, dy: 0 };
      const applyFilter = () => {
        if (disp) disp.setAttribute("scale", waveProxy.scale.toFixed(2));
        if (offset) {
          offset.setAttribute("dx", waveProxy.dx.toFixed(2));
          offset.setAttribute("dy", waveProxy.dy.toFixed(2));
        }
      };

      const rxTo = gsap.quickTo(sheet, "rotateX", { duration: 0.65, ease: "power2.out" });
      const ryTo = gsap.quickTo(sheet, "rotateY", { duration: 0.65, ease: "power2.out" });
      const specXTo = spec ? gsap.quickTo(spec, "xPercent", { duration: 0.6, ease: "power2.out" }) : null;
      const specYTo = spec ? gsap.quickTo(spec, "yPercent", { duration: 0.6, ease: "power2.out" }) : null;

      let hoverLoop: gsap.core.Timeline | null = null;
      let driftTween: gsap.core.Tween | null = null;
      let isHovered = false;

      const stopLoop = () => {
        hoverLoop?.kill();
        hoverLoop = null;
        driftTween?.kill();
        driftTween = null;
      };

      const startHover = () => {
        if (isHovered) return;
        isHovered = true;
        stopLoop();

        gsap.killTweensOf([host, sheet, waveProxy, light, shade, spec].filter(Boolean));

        // Lift cloth softly off the surface and strengthen shadow beneath folds
        gsap.to(host, {
          filter:
            "drop-shadow(0 26px 34px rgba(56,22,8,0.4)) drop-shadow(0 10px 16px rgba(42,16,4,0.24))",
          duration: 0.55,
          ease: "power2.out",
        });

        gsap.to(sheet, {
          y: -5,
          scale: 1.018,
          duration: 0.6,
          ease: "power2.out",
        });

        // Initial fabric ripple swell before settling into continuous gentle wind billows
        gsap.to(waveProxy, {
          scale: 9,
          duration: 0.5,
          ease: "sine.out",
          onUpdate: applyFilter,
          onComplete: () => {
            if (!isHovered) return;
            hoverLoop = gsap.timeline({ repeat: -1, yoyo: true });
            hoverLoop
              .to(
                waveProxy,
                {
                  scale: 4.8,
                  duration: 2.1,
                  ease: "sine.inOut",
                  onUpdate: applyFilter,
                },
                0,
              )
              .to(
                sheet,
                {
                  rotateZ: 0.55,
                  skewX: -0.7,
                  duration: 2.3,
                  ease: "sine.inOut",
                },
                0,
              );
          },
        });

        driftTween = gsap.fromTo(
          waveProxy,
          { dx: -20, dy: -9 },
          { dx: 20, dy: 9, duration: 2.5, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: applyFilter },
        );

        if (light) {
          gsap.fromTo(
            light,
            { opacity: 0, xPercent: -70, skewX: -12 },
            {
              opacity: 0.9,
              xPercent: 72,
              skewX: 8,
              duration: 2.7,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            },
          );
        }

        if (shade) {
          gsap.fromTo(
            shade,
            { opacity: 0, xPercent: -55, skewX: -8 },
            {
              opacity: 0.72,
              xPercent: 60,
              skewX: 10,
              duration: 2.9,
              delay: 0.25,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            },
          );
        }

        if (spec) {
          gsap.to(spec, { opacity: 0.55, duration: 0.45, ease: "power1.out" });
        }
      };

      const endHover = () => {
        if (!isHovered) return;
        isHovered = false;
        stopLoop();

        gsap.killTweensOf([host, sheet, waveProxy, light, shade, spec].filter(Boolean));
        rxTo(0);
        ryTo(0);
        specXTo?.(0);
        specYTo?.(0);

        gsap.to(host, {
          filter:
            "drop-shadow(0 16px 24px rgba(56,22,8,0.32)) drop-shadow(0 5px 10px rgba(42,16,4,0.2))",
          duration: 0.7,
          ease: "power3.out",
        });

        gsap.to(sheet, {
          y: 0,
          scale: 1,
          rotateZ: 0,
          skewX: 0,
          duration: 0.75,
          ease: "power3.out",
        });

        gsap.to(waveProxy, {
          scale: 0,
          dx: 0,
          dy: 0,
          duration: 0.65,
          ease: "power2.out",
          onUpdate: applyFilter,
        });

        if (light) gsap.to(light, { opacity: 0, duration: 0.5, ease: "power2.out" });
        if (shade) gsap.to(shade, { opacity: 0, duration: 0.5, ease: "power2.out" });
        if (spec) gsap.to(spec, { opacity: 0, duration: 0.45, ease: "power2.out" });
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rxTo(-ny * 3.8);
        ryTo(nx * 4.4);
        specXTo?.(nx * 36);
        specYTo?.(ny * 24);
      };

      host.addEventListener("pointerenter", startHover);
      host.addEventListener("pointerleave", endHover);
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("focus", startHover);
      host.addEventListener("blur", endHover);

      return () => {
        stopLoop();
        host.removeEventListener("pointerenter", startHover);
        host.removeEventListener("pointerleave", endHover);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("focus", startHover);
        host.removeEventListener("blur", endHover);
      };
    },
    { scope: hostRef },
  );

  return (
    <div
      ref={hostRef}
      tabIndex={0}
      role="figure"
      aria-label="Weathered cloth map of the Adi Shankara Institute of Engineering and Technology campus"
      className="group relative w-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-maroon"
      style={{
        perspective: "1100px",
        filter: "drop-shadow(0 16px 24px rgba(56,22,8,0.32)) drop-shadow(0 5px 10px rgba(42,16,4,0.2))",
      }}
    >
      {/* Hidden SVG definitions for frayed edge clip, fine cloth grain, and breeze ripple displacement */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={ROUGH_EDGE_PATH} />
          </clipPath>

          <filter id={filterId} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.0085 0.017"
              numOctaves={2}
              seed={7}
              result="waveTex"
            />
            <feOffset ref={offsetRef} in="waveTex" dx="0" dy="0" result="waveMoved" />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="waveMoved"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter id={weaveId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={3} seed={11} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Clipped aged cloth sheet with rough edges */}
      <div
        ref={sheetRef}
        className="relative aspect-video w-full overflow-hidden bg-[#DFC393] will-change-transform"
        style={{ clipPath: `url(#${clipId})`, transformStyle: "preserve-3d" }}
      >
        {/* Campus map artwork with live displacement ripple when catching breeze */}
        <div
          className="absolute -inset-[1.8%] motion-reduce:!filter-none"
          style={{ filter: `url(#${filterId})` }}
        >
          <Image
            src={artwork.campusMap.src}
            alt="Illustrated Adi Shankara Campus Map showing playground, academic block, auditorium, basketball court, canteen, and labs"
            fill
            sizes="(min-width: 768px) 48vw, 94vw"
            draggable={false}
            className="object-cover sepia-[0.12] contrast-[1.03] saturate-[0.94]"
          />
        </div>

        {/* Woven linen warp & weft grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-55 mix-blend-multiply"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(84,42,14,0.08) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(84,42,14,0.07) 0 1px, transparent 1px 3px)",
          }}
        />
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14] mix-blend-multiply">
          <rect width="100%" height="100%" filter={`url(#${weaveId})`} />
        </svg>

        {/* Subtle cloth fold creases: horizontal center fold + vertical third folds + corner crease */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {/* Horizontal center crease */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
            <div className="h-[10px] w-full bg-[linear-gradient(180deg,transparent_0%,rgba(68,28,8,0.12)_48%,rgba(255,244,218,0.22)_54%,transparent_100%)] mix-blend-multiply" />
            <div className="absolute inset-x-0 top-[4.5px] h-px bg-[rgba(62,24,6,0.28)]" />
            <div className="absolute inset-x-0 top-[5.5px] h-px bg-[rgba(255,246,224,0.42)]" />
          </div>

          {/* Vertical third creases */}
          {["33.3%", "66.6%"].map((left) => (
            <div key={left} className="absolute inset-y-0 -translate-x-1/2" style={{ left }}>
              <div className="h-full w-[12px] bg-[linear-gradient(90deg,transparent_0%,rgba(68,28,8,0.1)_48%,rgba(255,244,218,0.2)_55%,transparent_100%)] mix-blend-multiply" />
              <div className="absolute inset-y-0 left-[5.5px] w-px bg-[rgba(62,24,6,0.24)]" />
              <div className="absolute inset-y-0 left-[6.5px] w-px bg-[rgba(255,246,224,0.38)]" />
            </div>
          ))}

          {/* Faint diagonal corner wear crease (bottom-right) */}
          <div
            className="absolute bottom-0 right-0 h-28 w-28 opacity-45"
            style={{
              background:
                "linear-gradient(315deg, rgba(64,26,8,0.22) 0%, rgba(64,26,8,0.08) 38%, rgba(255,245,220,0.3) 40%, transparent 45%)",
            }}
          />
        </div>

        {/* Aged & weathered edge stains / foxing patina */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow:
              "inset 0 0 32px rgba(68,28,8,0.38), inset 0 0 10px rgba(44,16,4,0.34), inset 0 1px 0 rgba(255,244,218,0.3)",
            background:
              "radial-gradient(ellipse 84% 78% at 50% 50%, transparent 56%, rgba(84,36,12,0.16) 86%, rgba(56,22,6,0.32) 100%)",
          }}
        />

        {/* Billowing breeze light & fold-shadow bands sliding across the map on hover */}
        <div
          ref={billowLightRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-10 -left-1/3 -right-1/3 opacity-0 mix-blend-soft-light will-change-transform"
          style={{
            background:
              "linear-gradient(108deg, transparent 16%, rgba(255,248,224,0.34) 38%, rgba(255,238,186,0.58) 50%, rgba(255,248,224,0.24) 62%, transparent 82%)",
          }}
        />
        <div
          ref={billowShadeRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-10 -left-1/3 -right-1/3 opacity-0 mix-blend-multiply will-change-transform"
          style={{
            background:
              "linear-gradient(106deg, transparent 22%, rgba(64,26,8,0.14) 44%, rgba(54,20,4,0.22) 52%, rgba(64,26,8,0.1) 62%, transparent 80%)",
          }}
        />
        <div
          ref={specularRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 opacity-0 mix-blend-soft-light will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 52% 44% at 50% 50%, rgba(255,250,232,0.48) 0%, rgba(255,238,192,0.18) 46%, transparent 74%)",
          }}
        />
      </div>
    </div>
  );
}
