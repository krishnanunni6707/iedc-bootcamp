"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import createGlobe from "cobe";
import { cn } from "@/lib/utils";

export interface CdnMarker {
  id: string;
  location: [number, number];
  region: string;
  title?: string;
  time?: string;
  color?: [number, number, number];
}

export interface CdnArc {
  id: string;
  from: [number, number];
  to: [number, number];
}

export interface GlobeCdnProps {
  markers?: CdnMarker[];
  arcs?: CdnArc[];
  className?: string;
  speed?: number;
  variant?: "default" | "vintage";
  activeMarkerId?: string;
  focusLocation?: [number, number] | null;
  onMarkerSelect?: (id: string) => void;
  showArcBadges?: boolean;
}

type AnchorStyle = React.CSSProperties & {
  positionAnchor?: string;
};

const defaultMarkers: CdnMarker[] = [
  { id: "cdn-iad", location: [38.95, -77.45], region: "iad1" },
  { id: "cdn-sfo", location: [37.62, -122.38], region: "sfo1" },
  { id: "cdn-cdg", location: [49.01, 2.55], region: "cdg1" },
  { id: "cdn-hnd", location: [35.55, 139.78], region: "hnd1" },
  { id: "cdn-syd", location: [-33.95, 151.18], region: "syd1" },
  { id: "cdn-gru", location: [-23.43, -46.47], region: "gru1" },
  { id: "cdn-sin", location: [1.36, 103.99], region: "sin1" },
  { id: "cdn-arn", location: [59.65, 17.93], region: "arn1" },
  { id: "cdn-dub", location: [53.43, -6.25], region: "dub1" },
  { id: "cdn-bom", location: [19.09, 72.87], region: "bom1" },
];

const defaultArcs: CdnArc[] = [
  { id: "cdn-arc-1", from: [38.95, -77.45], to: [49.01, 2.55] },
  { id: "cdn-arc-2", from: [37.62, -122.38], to: [35.55, 139.78] },
  { id: "cdn-arc-3", from: [49.01, 2.55], to: [1.36, 103.99] },
  { id: "cdn-arc-4", from: [38.95, -77.45], to: [-23.43, -46.47] },
  { id: "cdn-arc-5", from: [35.55, 139.78], to: [-33.95, 151.18] },
  { id: "cdn-arc-6", from: [49.01, 2.55], to: [19.09, 72.87] },
];

function locationToAngles(lat: number, lng: number): [number, number] {
  const phi = Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2);
  const theta = Math.max(-0.45, Math.min(0.65, (lat * Math.PI) / 180 * 0.65));
  return [phi, theta];
}

export function GlobeCdn({
  markers = defaultMarkers,
  arcs = defaultArcs,
  className = "",
  speed = 0.003,
  variant = "default",
  activeMarkerId,
  focusLocation,
  onMarkerSelect,
  showArcBadges = variant === "default",
}: GlobeCdnProps) {
  const isVintage = variant === "vintage";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const globeRef = useRef<ReturnType<typeof createGlobe> | null>(null);
  const pointerInteracting = useRef<{ x: number; y: number } | null>(null);
  const dragOffset = useRef({ phi: 0, theta: 0 });
  const phiOffsetRef = useRef(0);
  const thetaOffsetRef = useRef(0);
  const isPausedRef = useRef(false);
  const focusTargetRef = useRef<[number, number] | null>(null);
  const phiCurRef = useRef(0.35);
  const thetaCurRef = useRef(0.24);
  const uid = useId().replace(/:/g, "");

  const [traffic, setTraffic] = useState(() =>
    defaultArcs.map((a, i) => ({
      id: a.id,
      value: [420, 380, 290, 185, 156, 134][i] || 100,
    })),
  );

  useEffect(() => {
    if (!focusLocation) {
      focusTargetRef.current = null;
      return;
    }
    focusTargetRef.current = locationToAngles(focusLocation[0], focusLocation[1]);
  }, [focusLocation]);

  // Update highlighted marker colors cleanly without rebuilding WebGL context
  useEffect(() => {
    if (!globeRef.current) return;
    globeRef.current.update({
      markers: markers.map((m) => {
        const isActive = activeMarkerId === m.id;
        return {
          location: m.location,
          size: isVintage ? (isActive ? 0.042 : 0.022) : 0.012,
          id: m.id,
          color: m.color ?? (isVintage ? (isActive ? [0.97, 0.72, 0.04] : [0.55, 0.06, 0.09]) : [0, 0, 0]),
        };
      }),
    });
  }, [activeMarkerId, isVintage, markers]);

  useEffect(() => {
    if (!showArcBadges) return;
    const interval = setInterval(() => {
      setTraffic((data) =>
        data.map((t) => ({
          ...t,
          value: Math.max(50, t.value + Math.floor(Math.random() * 21) - 10),
        })),
      );
    }, 250);
    return () => clearInterval(interval);
  }, [showArcBadges]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerInteracting.current = { x: e.clientX, y: e.clientY };
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
    isPausedRef.current = true;
    focusTargetRef.current = null;
  }, []);

  const handlePointerUp = useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi;
      thetaOffsetRef.current += dragOffset.current.theta;
      dragOffset.current = { phi: 0, theta: 0 };
    }
    pointerInteracting.current = null;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
    isPausedRef.current = false;
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (pointerInteracting.current !== null) {
        dragOffset.current = {
          phi: (e.clientX - pointerInteracting.current.x) / 300,
          theta: (e.clientY - pointerInteracting.current.y) / 1000,
        };
      }
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [handlePointerUp]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    let globe: ReturnType<typeof createGlobe> | null = null;
    let animationId: number | null = null;

    function init() {
      const width = canvas.offsetWidth;
      if (width === 0 || globe) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width,
        height: width,
        phi: phiCurRef.current,
        theta: thetaCurRef.current,
        dark: isVintage ? 0.16 : 0,
        diffuse: isVintage ? 1.55 : 1.5,
        mapSamples: isVintage ? 18000 : 16000,
        mapBrightness: isVintage ? 5.6 : 10,
        mapBaseBrightness: isVintage ? 0.16 : undefined,
        baseColor: isVintage ? [0.91, 0.8, 0.58] : [1, 1, 1],
        markerColor: isVintage ? [0.55, 0.06, 0.09] : [0, 0, 0],
        glowColor: isVintage ? [0.9, 0.77, 0.48] : [0.94, 0.93, 0.91],
        markerElevation: isVintage ? 0.028 : 0.02,
        markers: markers.map((m) => ({
          location: m.location,
          size: isVintage ? (activeMarkerId === m.id ? 0.042 : 0.022) : 0.012,
          id: m.id,
          color: m.color ?? (isVintage ? [0.55, 0.06, 0.09] : [0, 0, 0]),
        })),
        arcs: arcs.map((a) => ({ from: a.from, to: a.to, id: a.id })),
        arcColor: isVintage ? [0.74, 0.42, 0.1] : [0, 0, 0],
        arcWidth: isVintage ? 0.55 : 0.5,
        arcHeight: isVintage ? 0.22 : 0.25,
        opacity: isVintage ? 0.92 : 0.7,
      });
      globeRef.current = globe;

      function animate() {
        if (!isPausedRef.current) {
          if (focusTargetRef.current) {
            const [tPhi, tTheta] = focusTargetRef.current;
            const currentTotalPhi = phiCurRef.current + phiOffsetRef.current;
            const diffPhi = Math.atan2(Math.sin(tPhi - currentTotalPhi), Math.cos(tPhi - currentTotalPhi));
            phiCurRef.current += diffPhi * 0.06;
            const diffTheta = tTheta - (thetaCurRef.current + thetaOffsetRef.current);
            thetaCurRef.current += diffTheta * 0.06;
          } else {
            phiCurRef.current += speed;
          }
        }
        globe?.update({
          phi: phiCurRef.current + phiOffsetRef.current + dragOffset.current.phi,
          theta: thetaCurRef.current + thetaOffsetRef.current + dragOffset.current.theta,
        });
        animationId = requestAnimationFrame(animate);
      }
      animate();
      setTimeout(() => {
        if (canvas) canvas.style.opacity = "1";
      });
    }

    if (canvas.offsetWidth > 0) {
      init();
    } else {
      const ro = new ResizeObserver((entries) => {
        if (entries[0]?.contentRect.width > 0) {
          ro.disconnect();
          init();
        }
      });
      ro.observe(canvas);
    }

    return () => {
      if (animationId !== null) cancelAnimationFrame(animationId);
      if (globe) globe.destroy();
      globeRef.current = null;
    };
    // Intentionally initialize once per marker/arc list or visual variant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers, arcs, speed, isVintage]);

  const pyramidFaceStyle = (nth: number, isActive: boolean): React.CSSProperties => {
    const transforms = [
      "rotateY(0deg) translateZ(4px) rotateX(19.5deg)",
      "rotateY(120deg) translateZ(4px) rotateX(19.5deg)",
      "rotateY(240deg) translateZ(4px) rotateX(19.5deg)",
      "rotateX(-90deg) rotateZ(60deg) translateY(4px)",
    ];
    const colors = isVintage
      ? isActive
        ? ["#D58B13", "#F9B900", "#FFE46E", "#800D12"]
        : ["#64090E", "#800D12", "#A91E28", "#4A070A"]
      : ["#111", "#333", "#555", "#222"];
    return {
      position: "absolute",
      left: -0.5,
      top: 0,
      width: 0,
      height: 0,
      borderLeft: "6.5px solid transparent",
      borderRight: "6.5px solid transparent",
      borderBottom: `13px solid ${colors[nth]}`,
      transformOrigin: "center bottom",
      transform: transforms[nth],
    };
  };

  return (
    <div className={cn("relative aspect-square select-none", className)}>
      <style>{`
        @keyframes pyramid-spin {
          0% { transform: rotateX(20deg) rotateY(0deg); }
          100% { transform: rotateX(20deg) rotateY(360deg); }
        }
      `}</style>

      {/* Old antique cartographic brass meridian bezel & subtle parchment grain */}
      {isVintage && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2.5 rounded-full border-2 border-gold-deep/65 shadow-[0_24px_48px_-16px_rgba(72,24,10,0.45),inset_0_0_24px_rgba(213,139,19,0.22)] sm:-inset-3.5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-full border border-maroon/25 sm:-inset-1.5"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className="pointer-events-none absolute -inset-3.5 h-[calc(100%+1.75rem)] w-[calc(100%+1.75rem)] sm:-inset-5 sm:h-[calc(100%+2.5rem)] sm:w-[calc(100%+2.5rem)]"
          >
            <circle
              cx="200"
              cy="200"
              r="189"
              fill="none"
              stroke="#B57514"
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
            {["N", "E", "S", "W"].map((dir, i) => {
              const ang = (i * 90 - 90) * (Math.PI / 180);
              const x = 200 + Math.cos(ang) * 194;
              const y = 200 + Math.sin(ang) * 194;
              return (
                <text
                  key={dir}
                  x={x}
                  y={y + 3}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="0.08em"
                  fill="#800D12"
                  opacity="0.72"
                >
                  {dir}
                </text>
              );
            })}
          </svg>
        </>
      )}

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        style={{
          width: "100%",
          height: "100%",
          cursor: "grab",
          opacity: 0,
          transition: "opacity 1.2s ease",
          borderRadius: "50%",
          touchAction: "none",
          filter: isVintage ? "sepia(0.24) contrast(1.06) saturate(0.95)" : undefined,
        }}
      />

      {/* Old parchment paper-grain, faint graticule meridians & spherical shading patina */}
      {isVintage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          style={{
            boxShadow:
              "inset -22px -26px 46px rgba(68,26,8,0.28), inset 16px 16px 34px rgba(255,244,210,0.38)",
          }}
        >
          <svg viewBox="0 0 200 200" className="h-full w-full opacity-25 mix-blend-multiply">
            <defs>
              <filter id={`globe-parchment-${uid}`} x="0%" y="0%" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={9} stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
            </defs>
            <ellipse cx="100" cy="100" rx="98" ry="38" fill="none" stroke="#7E3F12" strokeWidth="0.6" strokeDasharray="2 3" />
            <ellipse cx="100" cy="100" rx="98" ry="70" fill="none" stroke="#7E3F12" strokeWidth="0.5" />
            <ellipse cx="100" cy="100" rx="44" ry="98" fill="none" stroke="#7E3F12" strokeWidth="0.6" strokeDasharray="2 3" />
            <line x1="2" y1="100" x2="198" y2="100" stroke="#800D12" strokeWidth="0.75" strokeOpacity="0.45" />
            <line x1="100" y1="2" x2="100" y2="198" stroke="#800D12" strokeWidth="0.55" strokeOpacity="0.35" />
            <circle cx="100" cy="100" r="100" fill="transparent" filter={`url(#globe-parchment-${uid})`} opacity="0.22" />
          </svg>
        </div>
      )}

      {/* Anchored Event / Location Marks */}
      {markers.map((m) => {
        const isActive = activeMarkerId === m.id;
        const anchorStyle: AnchorStyle = {
          position: "absolute",
          positionAnchor: `--cobe-${m.id}`,
          bottom: "anchor(top)",
          left: "anchor(center)",
          translate: "-50% 0",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          zIndex: isActive ? 30 : 10,
          pointerEvents: onMarkerSelect ? "auto" : "none",
          opacity: `var(--cobe-visible-${m.id}, 0)`,
          filter: `blur(calc((1 - var(--cobe-visible-${m.id}, 0)) * 8px))`,
          transition: "opacity 0.3s, filter 0.3s, transform 0.25s",
        };
        return (
          <div key={m.id} style={anchorStyle}>
            <div
              style={{
                width: 12,
                height: 12,
                position: "relative",
                transformStyle: "preserve-3d",
                animation: "pyramid-spin 4s linear infinite",
                pointerEvents: "none",
              }}
            >
              {[0, 1, 2, 3].map((n) => (
                <div key={n} style={pyramidFaceStyle(n, isActive)} />
              ))}
            </div>
            {onMarkerSelect ? (
              <button
                type="button"
                onClick={() => onMarkerSelect(m.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-0.5 font-accent text-[0.64rem] font-bold tracking-[0.07em] whitespace-nowrap uppercase shadow-[0_4px_12px_rgba(62,20,8,0.34)] transition-transform hover:scale-105 max-sm:px-1.5 max-sm:py-[1px] max-sm:text-[0.52rem]",
                  isVintage
                    ? isActive
                      ? "border-[#F9B900] bg-[#800D12] text-[#FFE46E] scale-110 ring-1 ring-[#F9B900]/60"
                      : "border-[#B57514] bg-[#FBF0D9] text-[#6B090E] hover:bg-[#FFF8E6]"
                    : "border-neutral-300 bg-white text-black",
                )}
              >
                {m.region}
              </button>
            ) : (
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 font-accent text-[0.64rem] font-bold tracking-[0.07em] whitespace-nowrap shadow-[0_4px_12px_rgba(62,20,8,0.34)]",
                  isVintage
                    ? isActive
                      ? "border-[#F9B900] bg-[#800D12] text-[#FFE46E]"
                      : "border-[#B57514] bg-[#FBF0D9] text-[#6B090E]"
                    : "border-neutral-300 bg-white font-mono text-[0.55rem] text-black",
                )}
              >
                {m.region}
              </span>
            )}
          </div>
        );
      })}

      {showArcBadges &&
        traffic.map((t) => {
          const arcStyle: AnchorStyle = {
            position: "absolute",
            positionAnchor: `--cobe-arc-${t.id}`,
            bottom: "anchor(top)",
            left: "anchor(center)",
            translate: "-50% 0",
            fontFamily: "monospace",
            fontSize: "0.5rem",
            color: "#fff",
            background: "#000",
            padding: "3px 8px",
            borderRadius: 4,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            opacity: `var(--cobe-visible-arc-${t.id}, 0)`,
            filter: `blur(calc((1 - var(--cobe-visible-arc-${t.id}, 0)) * 8px))`,
            transition: "opacity 0.3s, filter 0.3s",
          };
          return (
            <div key={t.id} style={arcStyle}>
              {t.value}k req/s
            </div>
          );
        })}
    </div>
  );
}

export default GlobeCdn;
