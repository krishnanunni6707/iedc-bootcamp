"use client";

import { cn } from "@/lib/utils";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

export type FloatingDockItem = {
  title: string;
  icon: React.ReactNode;
  href: string;
};

export type DockTheme = {
  diskBg: string;
  diskBorder: string;
  diskGlow: string;
  trackColor: string;
  progressStart: string;
  progressEnd: string;
  hubFill: string;
  hubStroke: string;
  itemIdleClass: string;
  itemActiveClass: string;
  tooltipClass: string;
  mobileButtonIdle: string;
  mobileButtonOpen: string;
};

export const DEFAULT_DOCK_THEME: DockTheme = {
  diskBg: "rgba(251, 238, 214, 0.9)",
  diskBorder: "rgba(213, 139, 19, 0.74)",
  diskGlow: "-12px 0 38px -10px rgba(87, 5, 11, 0.42), inset 10px 0 26px -14px rgba(213, 139, 19, 0.25)",
  trackColor: "rgba(128, 13, 18, 0.16)",
  progressStart: "#F9B900",
  progressEnd: "#800D12",
  hubFill: "#800D12",
  hubStroke: "#F9B900",
  itemIdleClass:
    "border-[#B57514]/55 bg-[#FFF8E8] text-[#800D12] hover:border-[#F9B900] hover:bg-[#F9EBCE] hover:text-[#913E20]",
  itemActiveClass:
    "border-[#F9B900] bg-[#800D12] text-[#FFE46E] shadow-[0_8px_18px_-4px_rgba(128,13,18,0.55),inset_0_0_0_1px_rgba(249,185,0,0.45)]",
  tooltipClass: "border-[#B57514]/70 bg-[#FBF0D9] text-[#6B090E]",
  mobileButtonIdle: "bg-[#FBF0D9] border-[#B57514] text-[#800D12]",
  mobileButtonOpen: "border-[#F9B900] bg-[#800D12] text-[#FFE46E]",
};

export const FloatingDock = ({
  items,
  desktopClassName,
  orientation = "semicircle",
  activeHref,
  theme = DEFAULT_DOCK_THEME,
  open = true,
  compact = false,
  onNavigate,
  onPeekClick,
}: {
  items: FloatingDockItem[];
  desktopClassName?: string;
  orientation?: "horizontal" | "vertical" | "semicircle";
  activeHref?: string;
  theme?: DockTheme;
  open?: boolean;
  compact?: boolean;
  onNavigate?: () => void;
  onPeekClick?: () => void;
}) => {
  return (
    <FloatingDockDisk
      items={items}
      className={desktopClassName}
      orientation={orientation}
      activeHref={activeHref}
      theme={theme}
      open={open}
      compact={compact}
      onNavigate={onNavigate}
      onPeekClick={onPeekClick}
    />
  );
};

export const FloatingDockDesktop = FloatingDockDisk;

function FloatingDockDisk({
  items,
  className,
  orientation = "horizontal",
  activeHref,
  theme = DEFAULT_DOCK_THEME,
  open = true,
  compact = false,
  peek = 0,
  onNavigate,
  onPeekClick,
}: {
  items: FloatingDockItem[];
  className?: string;
  orientation?: "horizontal" | "vertical" | "semicircle";
  activeHref?: string;
  theme?: DockTheme;
  open?: boolean;
  compact?: boolean;
  /** Pixels of the disk visible while closed; holds the "Menu" label */
  peek?: number;
  onNavigate?: () => void;
  onPeekClick?: () => void;
}) {
  const mouseX = useMotionValue(Infinity);
  const mouseY = useMotionValue(Infinity);
  const uid = useId().replace(/:/g, "");
  const isSemi = orientation === "semicircle";
  const isVertical = orientation === "vertical";

  const semiRadius = compact ? 150 : 148;
  const semiArcR = compact ? 98 : 92;
  const progressR = compact ? 142 : 140;
  const progressDegSpan = compact ? 34 : 48;

  const progressPathRef = useRef<SVGPathElement>(null);
  const progressDotRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (!isSemi) return;
    const updateProgressDom = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      if (progressPathRef.current) {
        progressPathRef.current.style.strokeDashoffset = (1 - clamped).toFixed(4);
      }
      if (progressDotRef.current) {
        const ang = ((-progressDegSpan + clamped * progressDegSpan * 2) * Math.PI) / 180;
        const x = semiRadius - progressR * Math.cos(ang);
        const y = semiRadius + progressR * Math.sin(ang);
        progressDotRef.current.setAttribute("cx", x.toFixed(2));
        progressDotRef.current.setAttribute("cy", y.toFixed(2));
      }
    };

    const readDomScrollProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      updateProgressDom(window.scrollY / max);
    };

    readDomScrollProgress();
    window.addEventListener("scroll", readDomScrollProgress, { passive: true });
    window.addEventListener("resize", readDomScrollProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", readDomScrollProgress);
      window.removeEventListener("resize", readDomScrollProgress);
    };
  }, [isSemi, progressDegSpan, progressR, semiRadius]);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  };

  const handleLeave = () => {
    mouseX.set(Infinity);
    mouseY.set(Infinity);
  };

  if (isSemi) {
    const count = items.length;
    const maxDeg = count > 1 ? (compact ? 60 : 62) : 0;

    const startRad = (-progressDegSpan * Math.PI) / 180;
    const endRad = (progressDegSpan * Math.PI) / 180;
    const pStartX = semiRadius - progressR * Math.cos(startRad);
    const pStartY = semiRadius + progressR * Math.sin(startRad);
    const pEndX = semiRadius - progressR * Math.cos(endRad);
    const pEndY = semiRadius + progressR * Math.sin(endRad);
    const progressArcD = `M ${pStartX.toFixed(2)} ${pStartY.toFixed(2)} A ${progressR} ${progressR} 0 0 0 ${pEndX.toFixed(2)} ${pEndY.toFixed(2)}`;

    return (
      <motion.nav
        aria-label="Primary"
        onMouseMove={compact ? undefined : handleMove}
        onMouseLeave={compact ? undefined : handleLeave}
        onClick={!open && onPeekClick ? onPeekClick : undefined}
        className={cn(
          "rounded-l-full rounded-r-none border-y-2 border-l-2 border-r-0 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500 ease-out",
          !className?.includes("fixed") && !className?.includes("absolute") && "relative",
          className,
        )}
        style={{
          width: semiRadius,
          height: semiRadius * 2,
          backgroundColor: theme.diskBg,
          borderColor: theme.diskBorder,
          boxShadow: theme.diskGlow,
        }}
      >
        <div className="relative h-full w-full">
          {/* Astrolabe rings + curved outer-rim scroll progress arc */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${semiRadius} ${semiRadius * 2}`}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`dock-prog-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={theme.progressStart} />
                <stop offset="100%" stopColor={theme.progressEnd} />
              </linearGradient>
            </defs>

            <path
              d={progressArcD}
              fill="none"
              stroke={theme.trackColor}
              strokeWidth={compact ? "2.6" : "3"}
              strokeLinecap="round"
            />
            <path
              ref={progressPathRef}
              d={progressArcD}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1}
              fill="none"
              stroke={`url(#dock-prog-${uid})`}
              strokeWidth={compact ? "2.8" : "3.2"}
              strokeLinecap="round"
            />
            <circle
              ref={progressDotRef}
              cx={pStartX}
              cy={pStartY}
              r={compact ? "3.2" : "3.8"}
              fill={theme.progressStart}
              stroke={theme.hubFill}
              strokeWidth="1.4"
            />

            <path
              d={`M ${semiRadius} ${semiRadius - semiArcR} A ${semiArcR} ${semiArcR} 0 0 0 ${semiRadius} ${semiRadius + semiArcR}`}
              fill="none"
              stroke={theme.trackColor}
              strokeWidth="1.15"
              strokeDasharray="3 4"
            />
            <path
              d={`M ${semiRadius} ${semiRadius - (compact ? 26 : 34)} A ${compact ? 26 : 34} ${compact ? 26 : 34} 0 0 0 ${semiRadius} ${semiRadius + (compact ? 26 : 34)}`}
              fill="none"
              stroke={theme.diskBorder}
              strokeOpacity="0.45"
              strokeWidth="1.1"
            />
            <circle
              cx={semiRadius - (compact ? 6 : 7)}
              cy={semiRadius}
              r={compact ? "3.5" : "4.2"}
              fill={theme.hubFill}
              stroke={theme.hubStroke}
              strokeWidth="1.4"
            />
          </svg>

          {/* Vertical label between the progress rim and the screen edge, only while tucked away */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-180 font-accent leading-none font-bold tracking-[0.18em] uppercase transition-opacity duration-200 [writing-mode:vertical-rl]",
              peek >= 40 ? "text-base" : "text-xs",
              open ? "opacity-0" : "opacity-100",
            )}
            style={{ left: (peek + 9) / 2, color: theme.hubFill }}
          >
            Menu
          </span>

          {items.map((item, idx) => {
            const t = count > 1 ? idx / (count - 1) : 0.5;
            const deg = -maxDeg + t * maxDeg * 2;
            const rad = (deg * Math.PI) / 180;
            const cx = semiRadius - semiArcR * Math.cos(rad);
            const cy = semiRadius + semiArcR * Math.sin(rad);

            return (
              <motion.div
                key={item.title}
                animate={{
                  opacity: open ? 1 : 0,
                  scale: open ? 1 : 0.72,
                }}
                transition={{
                  duration: 0.28,
                  delay: open ? idx * 0.025 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: cx, top: cy, pointerEvents: open ? "auto" : "none" }}
              >
                <IconContainer
                  mouseX={mouseX}
                  mouseY={mouseY}
                  mode="2d"
                  compact={compact}
                  alwaysShowLabel={compact && open}
                  isActive={activeHref === item.href}
                  theme={theme}
                  onSelect={onNavigate}
                  {...item}
                />
              </motion.div>
            );
          })}
        </div>
      </motion.nav>
    );
  }

  return (
    <motion.nav
      aria-label="Primary"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        "border-2 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500",
        isVertical
          ? "flex w-14 flex-col items-end justify-center gap-3 rounded-2xl py-3 pr-2.5 pl-2.5"
          : "mx-auto flex h-16 items-end gap-4 rounded-2xl px-4 pb-3",
        className,
      )}
      style={{
        backgroundColor: theme.diskBg,
        borderColor: theme.diskBorder,
        boxShadow: theme.diskGlow,
      }}
    >
      {items.map((item) => (
        <IconContainer
          key={item.title}
          mouseX={mouseX}
          mouseY={mouseY}
          mode={isVertical ? "vertical" : "horizontal"}
          compact={compact}
          isActive={activeHref === item.href}
          theme={theme}
          onSelect={onNavigate}
          {...item}
        />
      ))}
    </motion.nav>
  );
}

function IconContainer({
  mouseX,
  mouseY,
  mode,
  compact = false,
  alwaysShowLabel = false,
  isActive,
  theme,
  onSelect,
  title,
  icon,
  href,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  mode: "horizontal" | "vertical" | "2d";
  compact?: boolean;
  alwaysShowLabel?: boolean;
  isActive: boolean;
  theme: DockTheme;
  onSelect?: () => void;
  title: string;
  icon: React.ReactNode;
  href: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform([mouseX, mouseY], ([vx, vy]: number[]) => {
    if (!Number.isFinite(vx) || !Number.isFinite(vy)) return 999;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return 999;
    const cx = bounds.left + bounds.width / 2;
    const cy = bounds.top + bounds.height / 2;
    if (mode === "2d") return Math.hypot(vx - cx, vy - cy);
    return mode === "vertical" ? vy - cy : vx - cx;
  });

  const baseSize = compact ? 44 : mode === "2d" ? 36 : 38;
  const peakSize = compact ? 44 : mode === "2d" ? 54 : 62;
  const reach = mode === "2d" ? 115 : 140;

  const widthTransform = useTransform(
    distance,
    mode === "2d" ? [0, reach] : [-reach, 0, reach],
    mode === "2d" ? [peakSize, baseSize] : [baseSize, peakSize, baseSize],
  );
  const heightTransform = useTransform(
    distance,
    mode === "2d" ? [0, reach] : [-reach, 0, reach],
    mode === "2d" ? [peakSize, baseSize] : [baseSize, peakSize, baseSize],
  );

  const baseIcon = compact ? 19 : mode === "2d" ? 17 : 18;
  const peakIcon = compact ? 19 : mode === "2d" ? 25 : 28;
  const widthTransformIcon = useTransform(
    distance,
    mode === "2d" ? [0, reach] : [-reach, 0, reach],
    mode === "2d" ? [peakIcon, baseIcon] : [baseIcon, peakIcon, baseIcon],
  );
  const heightTransformIcon = useTransform(
    distance,
    mode === "2d" ? [0, reach] : [-reach, 0, reach],
    mode === "2d" ? [peakIcon, baseIcon] : [baseIcon, peakIcon, baseIcon],
  );

  const springCfg = { mass: 0.12, stiffness: 170, damping: 14 };
  const width = useSpring(widthTransform, springCfg);
  const height = useSpring(heightTransform, springCfg);
  const widthIcon = useSpring(widthTransformIcon, springCfg);
  const heightIcon = useSpring(heightTransformIcon, springCfg);

  const [hovered, setHovered] = useState(false);
  const leftTooltip = mode === "2d" || mode === "vertical";
  const showLabel = alwaysShowLabel || hovered;

  return (
    <a
      href={href}
      aria-label={title}
      aria-current={isActive ? "location" : undefined}
      onClick={onSelect}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
    >
      <motion.div
        ref={ref}
        style={{ width, height }}
        onMouseEnter={compact ? undefined : () => setHovered(true)}
        onMouseLeave={compact ? undefined : () => setHovered(false)}
        className={cn(
          "relative flex aspect-square items-center justify-center rounded-full border transition-colors duration-300",
          isActive ? theme.itemActiveClass : theme.itemIdleClass,
        )}
      >
        <AnimatePresence>
          {showLabel && (
            <motion.div
              initial={leftTooltip ? { opacity: 0, x: 8, y: "-50%" } : { opacity: 0, y: 10, x: "-50%" }}
              animate={leftTooltip ? { opacity: 1, x: 0, y: "-50%" } : { opacity: 1, y: 0, x: "-50%" }}
              exit={leftTooltip ? { opacity: 0, x: 4, y: "-50%" } : { opacity: 0, y: 2, x: "-50%" }}
              className={cn(
                "pointer-events-none absolute z-10 w-fit rounded-full border font-accent font-bold whitespace-pre uppercase shadow-[0_8px_20px_-6px_rgba(87,5,11,0.38)] transition-colors duration-300",
                compact ? "px-2.5 py-1 text-xs tracking-[0.14em]" : "px-3 py-1 text-[0.66rem] tracking-[0.18em]",
                theme.tooltipClass,
                leftTooltip ? (compact ? "right-full top-1/2 mr-2" : "right-full top-1/2 mr-3") : "-top-9 left-1/2",
              )}
            >
              {title}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          style={{ width: widthIcon, height: heightIcon }}
          className="flex items-center justify-center"
        >
          {icon}
        </motion.div>
      </motion.div>
    </a>
  );
}

export default FloatingDock;
