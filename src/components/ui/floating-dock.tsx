"use client";

import { cn } from "@/lib/utils";
import { IconLayoutNavbarCollapse } from "@tabler/icons-react";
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
  itemIdleClass: "border-[#B57514]/55 bg-[#FFF8E8] text-[#800D12] hover:border-[#F9B900] hover:bg-[#F9EBCE] hover:text-[#B95631]",
  itemActiveClass: "border-[#F9B900] bg-[#800D12] text-[#FFE46E] shadow-[0_8px_18px_-4px_rgba(128,13,18,0.55),inset_0_0_0_1px_rgba(249,185,0,0.45)]",
  tooltipClass: "border-[#B57514]/70 bg-[#FBF0D9] text-[#6B090E]",
  mobileButtonIdle: "bg-[#FBF0D9] border-[#B57514] text-[#800D12]",
  mobileButtonOpen: "border-[#F9B900] bg-[#800D12] text-[#FFE46E]",
};

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName,
  orientation = "horizontal",
  activeHref,
  theme = DEFAULT_DOCK_THEME,
  open = true,
  scrollProgress = 0,
}: {
  items: FloatingDockItem[];
  desktopClassName?: string;
  mobileClassName?: string;
  orientation?: "horizontal" | "vertical" | "semicircle";
  activeHref?: string;
  theme?: DockTheme;
  open?: boolean;
  scrollProgress?: number;
}) => {
  return (
    <>
      <FloatingDockDesktop
        items={items}
        className={desktopClassName}
        orientation={orientation}
        activeHref={activeHref}
        theme={theme}
        open={open}
        scrollProgress={scrollProgress}
      />
      <FloatingDockMobile
        items={items}
        className={mobileClassName}
        activeHref={activeHref}
        theme={theme}
      />
    </>
  );
};

export const FloatingDockMobile = ({
  items,
  className,
  activeHref,
  theme = DEFAULT_DOCK_THEME,
}: {
  items: FloatingDockItem[];
  className?: string;
  activeHref?: string;
  theme?: DockTheme;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative block md:hidden", className)}>
      <AnimatePresence>
        {open && (
          <motion.div
            layoutId="floating-dock-mobile-nav"
            className="absolute bottom-full right-0 mb-3 flex flex-col items-end gap-2.5"
          >
            {items.map((item, idx) => {
              const isActive = activeHref === item.href;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: 16, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    x: 16,
                    y: 8,
                    scale: 0.9,
                    transition: { delay: idx * 0.04 },
                  }}
                  transition={{ delay: (items.length - 1 - idx) * 0.04 }}
                >
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-label={item.title}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-full border px-3.5 py-2 shadow-[0_10px_24px_-8px_rgba(87,5,11,0.45)] backdrop-blur-md transition-colors duration-300",
                      isActive ? theme.itemActiveClass : theme.itemIdleClass,
                    )}
                  >
                    <span className="font-accent text-[0.65rem] font-bold tracking-[0.18em] uppercase">
                      {item.title}
                    </span>
                    <span className="flex h-4 w-4 items-center justify-center">{item.icon}</span>
                  </a>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-[0_12px_28px_-8px_rgba(87,5,11,0.55)] backdrop-blur-sm transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon",
          open ? theme.mobileButtonOpen : theme.mobileButtonIdle,
        )}
      >
        <IconLayoutNavbarCollapse
          className={cn("h-5 w-5 transition-transform duration-200", open && "rotate-180")}
        />
      </button>
    </div>
  );
};

const SEMI_RADIUS = 148; // 148px x 296px exact 180-degree semi-circular disk
const SEMI_ARC_R = 92; // Orbit along which the nav medallions sit
const PROGRESS_R = 140; // Outer crescent curve hugged by the live scroll progress line
const PROGRESS_DEG_SPAN = 48; // +/-48 deg spans the crescent cleanly so the full progress curve remains visible even when tucked

export const FloatingDockDesktop = ({
  items,
  className,
  orientation = "horizontal",
  activeHref,
  theme = DEFAULT_DOCK_THEME,
  open = true,
  scrollProgress = 0,
}: {
  items: FloatingDockItem[];
  className?: string;
  orientation?: "horizontal" | "vertical" | "semicircle";
  activeHref?: string;
  theme?: DockTheme;
  open?: boolean;
  scrollProgress?: number;
}) => {
  const mouseX = useMotionValue(Infinity);
  const mouseY = useMotionValue(Infinity);
  const uid = useId().replace(/:/g, "");
  const isSemi = orientation === "semicircle";
  const isVertical = orientation === "vertical";

  const progressPathRef = useRef<SVGPathElement>(null);
  const progressDotRef = useRef<SVGCircleElement>(null);

  // Sync live curved scroll-progress stroke & gem indicator along the outer disk rim at 60fps
  useEffect(() => {
    if (!isSemi) return;
    const updateProgressDom = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      if (progressPathRef.current) {
        progressPathRef.current.style.strokeDashoffset = (1 - clamped).toFixed(4);
      }
      if (progressDotRef.current) {
        const ang = ((-PROGRESS_DEG_SPAN + clamped * PROGRESS_DEG_SPAN * 2) * Math.PI) / 180;
        const x = SEMI_RADIUS - PROGRESS_R * Math.cos(ang);
        const y = SEMI_RADIUS + PROGRESS_R * Math.sin(ang);
        progressDotRef.current.setAttribute("cx", x.toFixed(2));
        progressDotRef.current.setAttribute("cy", y.toFixed(2));
      }
    };

    const readDomScrollProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      updateProgressDom(window.scrollY / max);
    };

    if (scrollProgress > 0) {
      updateProgressDom(scrollProgress);
    } else {
      readDomScrollProgress();
    }

    const onScrollOrResize = () => readDomScrollProgress();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [isSemi, scrollProgress]);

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
    const maxDeg = count > 1 ? 62 : 0;

    // Progress arc endpoints from top-left (-48 deg) sweeping counter-clockwise along the left rim to (+48 deg)
    const startRad = (-PROGRESS_DEG_SPAN * Math.PI) / 180;
    const endRad = (PROGRESS_DEG_SPAN * Math.PI) / 180;
    const pStartX = SEMI_RADIUS - PROGRESS_R * Math.cos(startRad);
    const pStartY = SEMI_RADIUS + PROGRESS_R * Math.sin(startRad);
    const pEndX = SEMI_RADIUS - PROGRESS_R * Math.cos(endRad);
    const pEndY = SEMI_RADIUS + PROGRESS_R * Math.sin(endRad);
    const progressArcD = `M ${pStartX.toFixed(2)} ${pStartY.toFixed(2)} A ${PROGRESS_R} ${PROGRESS_R} 0 0 0 ${pEndX.toFixed(2)} ${pEndY.toFixed(2)}`;

    return (
      <motion.nav
        aria-label="Primary"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={cn(
          "hidden rounded-l-full rounded-r-none border-y-2 border-l-2 border-r-0 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500 ease-out md:block",
          !className?.includes("fixed") && !className?.includes("absolute") && "relative",
          className,
        )}
        style={{
          width: SEMI_RADIUS,
          height: SEMI_RADIUS * 2,
          backgroundColor: theme.diskBg,
          borderColor: theme.diskBorder,
          boxShadow: theme.diskGlow,
        }}
      >
        <div className="relative h-full w-full">
          {/* Astrolabe rings + curved outer-rim scroll progress arc */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${SEMI_RADIUS} ${SEMI_RADIUS * 2}`}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`dock-prog-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={theme.progressStart} />
                <stop offset="100%" stopColor={theme.progressEnd} />
              </linearGradient>
            </defs>

            {/* Recessed full-curve progress track */}
            <path
              d={progressArcD}
              fill="none"
              stroke={theme.trackColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Active curved progress indicator */}
            <path
              ref={progressPathRef}
              d={progressArcD}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1}
              fill="none"
              stroke={`url(#dock-prog-${uid})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Live progress jewel gliding along the curve */}
            <circle
              ref={progressDotRef}
              cx={pStartX}
              cy={pStartY}
              r="3.8"
              fill={theme.progressStart}
              stroke={theme.hubFill}
              strokeWidth="1.4"
            />

            {/* Inner orbit & royal center hub */}
            <path
              d={`M ${SEMI_RADIUS} ${SEMI_RADIUS - SEMI_ARC_R} A ${SEMI_ARC_R} ${SEMI_ARC_R} 0 0 0 ${SEMI_RADIUS} ${SEMI_RADIUS + SEMI_ARC_R}`}
              fill="none"
              stroke={theme.trackColor}
              strokeWidth="1.15"
              strokeDasharray="3 4"
            />
            <path
              d={`M ${SEMI_RADIUS} ${SEMI_RADIUS - 34} A 34 34 0 0 0 ${SEMI_RADIUS} ${SEMI_RADIUS + 34}`}
              fill="none"
              stroke={theme.diskBorder}
              strokeOpacity="0.45"
              strokeWidth="1.1"
            />
            <circle
              cx={SEMI_RADIUS - 7}
              cy={SEMI_RADIUS}
              r="4.2"
              fill={theme.hubFill}
              stroke={theme.hubStroke}
              strokeWidth="1.4"
            />
          </svg>

          {items.map((item, idx) => {
            const t = count > 1 ? idx / (count - 1) : 0.5;
            const deg = -maxDeg + t * maxDeg * 2;
            const rad = (deg * Math.PI) / 180;
            const cx = SEMI_RADIUS - SEMI_ARC_R * Math.cos(rad);
            const cy = SEMI_RADIUS + SEMI_ARC_R * Math.sin(rad);

            return (
              <motion.div
                key={item.title}
                animate={{
                  opacity: open ? 1 : 0.12,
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
                  isActive={activeHref === item.href}
                  theme={theme}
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
          ? "hidden w-14 flex-col items-end justify-center gap-3 rounded-2xl py-3 pr-2.5 pl-2.5 md:flex"
          : "mx-auto hidden h-16 items-end gap-4 rounded-2xl px-4 pb-3 md:flex",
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
          isActive={activeHref === item.href}
          theme={theme}
          {...item}
        />
      ))}
    </motion.nav>
  );
};

function IconContainer({
  mouseX,
  mouseY,
  mode,
  isActive,
  theme,
  title,
  icon,
  href,
}: {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  mode: "horizontal" | "vertical" | "2d";
  isActive: boolean;
  theme: DockTheme;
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

  const baseSize = mode === "2d" ? 36 : 38;
  const peakSize = mode === "2d" ? 54 : 62;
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

  const baseIcon = mode === "2d" ? 17 : 18;
  const peakIcon = mode === "2d" ? 25 : 28;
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

  return (
    <a
      href={href}
      aria-label={title}
      aria-current={isActive ? "location" : undefined}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
    >
      <motion.div
        ref={ref}
        style={{ width, height }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "relative flex aspect-square items-center justify-center rounded-full border transition-colors duration-300",
          isActive ? theme.itemActiveClass : theme.itemIdleClass,
        )}
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={leftTooltip ? { opacity: 0, x: 8, y: "-50%" } : { opacity: 0, y: 10, x: "-50%" }}
              animate={leftTooltip ? { opacity: 1, x: 0, y: "-50%" } : { opacity: 1, y: 0, x: "-50%" }}
              exit={leftTooltip ? { opacity: 0, x: 4, y: "-50%" } : { opacity: 0, y: 2, x: "-50%" }}
              className={cn(
                "pointer-events-none absolute z-10 w-fit rounded-full border px-3 py-1 font-accent text-[0.66rem] font-bold tracking-[0.18em] whitespace-pre uppercase shadow-[0_8px_20px_-6px_rgba(87,5,11,0.38)] transition-colors duration-300",
                theme.tooltipClass,
                leftTooltip ? "right-full top-1/2 mr-3" : "-top-9 left-1/2",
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
