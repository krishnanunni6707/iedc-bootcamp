"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CalendarDays, CircleHelp, Compass, Home, ScrollText } from "lucide-react";
import { motion } from "motion/react";
import { navLinks } from "@/data/navigation";
import {
  DEFAULT_DOCK_THEME,
  FloatingDockDesktop,
  type DockTheme,
  type FloatingDockItem,
} from "@/components/ui/floating-dock";
import { useIntroDone } from "@/hooks/useIntro";
import { useSceneState } from "@/hooks/useSceneState";

/** Which nav item lights up for each section id */
const sectionToNav: Record<string, string> = {
  home: "#home",
  about: "#about",
  events: "#events",
  schedule: "#schedule",
  speakers: "#schedule",
  sponsors: "",
  register: "",
  gallery: "",
  venue: "",
  faq: "#faq",
  contact: "#faq",
  footer: "#faq",
};

const navIconByHref: Record<string, ReactNode> = {
  "#home": <Home className="h-full w-full" aria-hidden="true" />,
  "#about": <ScrollText className="h-full w-full" aria-hidden="true" />,
  "#events": <Compass className="h-full w-full" aria-hidden="true" />,
  "#schedule": <CalendarDays className="h-full w-full" aria-hidden="true" />,
  "#faq": <CircleHelp className="h-full w-full" aria-hidden="true" />,
};

const SILK_THEME: DockTheme = {
  diskBg: "rgba(76, 8, 14, 0.90)",
  diskBorder: "rgba(249, 185, 0, 0.72)",
  diskGlow: "-12px 0 38px -10px rgba(34, 2, 5, 0.62), inset 10px 0 26px -14px rgba(249, 185, 0, 0.22)",
  trackColor: "rgba(255, 240, 195, 0.22)",
  progressStart: "#FFE675",
  progressEnd: "#F9B900",
  hubFill: "#F9B900",
  hubStroke: "#57050B",
  itemIdleClass:
    "border-[#F9B900]/45 bg-[#62080E] text-[#FBEBD0] hover:border-[#FFE46E] hover:bg-[#800D12] hover:text-[#FFE46E]",
  itemActiveClass: "border-[#FFF3B8] bg-[#F9B900] text-[#57050B] shadow-[0_8px_18px_-4px_rgba(249,185,0,0.42)]",
  tooltipClass: "border-[#F9B900]/75 bg-[#57050B] text-[#FFE46E]",
  mobileButtonIdle: "bg-[#62080E] border-[#F9B900]/75 text-[#FFE46E]",
  mobileButtonOpen: "border-[#FFF3B8] bg-[#F9B900] text-[#57050B]",
};

const SAND_THEME: DockTheme = {
  ...DEFAULT_DOCK_THEME,
  diskBg: "rgba(246, 227, 192, 0.90)",
  diskBorder: "rgba(181, 117, 20, 0.74)",
  trackColor: "rgba(128, 13, 18, 0.18)",
  progressStart: "#D58B13",
  progressEnd: "#800D12",
};

const HERO_THEME: DockTheme = {
  ...DEFAULT_DOCK_THEME,
  diskBg: "rgba(249, 229, 193, 0.86)",
  diskBorder: "rgba(201, 133, 26, 0.72)",
  trackColor: "rgba(128, 13, 18, 0.16)",
  progressStart: "#F9B900",
  progressEnd: "#9E1420",
};

function getThemeForSection(id: string): DockTheme {
  if (id === "register" || id === "footer") return SILK_THEME;
  if (id === "home") return HERO_THEME;
  if (id === "about" || id === "schedule" || id === "venue") return SAND_THEME;
  return DEFAULT_DOCK_THEME;
}

export function Navbar() {
  const revealed = useIntroDone();
  const { stageEnabled, activeId } = useSceneState();
  const [fallbackActiveId, setFallbackActiveId] = useState("home");
  const [isMobile, setIsMobile] = useState(false);
  const [hasGutter, setHasGutter] = useState(false);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const gutter = window.matchMedia("(min-width: 1340px)");
    const sync = () => {
      setIsMobile(mq.matches);
      setHasGutter(gutter.matches);
      setOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    gutter.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      gutter.removeEventListener("change", sync);
    };
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openNow = useCallback(() => {
    cancelClose();
    setOpen(true);
  }, [cancelClose]);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => {
      setOpen(false);
    }, 220);
  }, [cancelClose]);

  useEffect(() => {
    if (!revealed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelClose();
    };
  }, [revealed, cancelClose]);

  useEffect(() => {
    if (stageEnabled) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setFallbackActiveId(e.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    Object.keys(sectionToNav).forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [stageEnabled]);

  const currentSectionId = stageEnabled ? activeId : fallbackActiveId;
  const activeHref = sectionToNav[currentSectionId] ?? "";
  const activeTheme = useMemo(() => getThemeForSection(currentSectionId), [currentSectionId]);

  const dockItems: FloatingDockItem[] = useMemo(
    () =>
      navLinks.map((l) => ({
        title: l.label,
        href: l.href,
        icon: navIconByHref[l.href] ?? <Compass className="h-full w-full" aria-hidden="true" />,
      })),
    [],
  );

  if (!revealed) return null;

  // At rest the dial peeks about as far as the page's side padding: enough for the Menu label, without covering content
  const tuckedOffset = isMobile ? 124 : hasGutter ? 90 : 118;

  return (
    <>
      {/* Touch backdrop closes the expanded mobile semi-circular disk cleanly when tapping outside */}
      {isMobile && open && (
        <div
          aria-hidden="true"
          data-site-menu
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/15 backdrop-blur-[1px]"
        />
      )}

      {/* Unified Semi-Circular Disk Navbar: peeking crescent + progress rim at rest; glides out cleanly on hover (desktop) or tap (mobile) */}
      <div data-site-menu className="pointer-events-none fixed inset-y-0 right-0 z-50 flex items-center">
        <motion.div
          initial={false}
          animate={{ x: open ? 0 : tuckedOffset }}
          transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.85 }}
          onPointerEnter={isMobile ? undefined : openNow}
          onPointerLeave={isMobile ? undefined : scheduleClose}
          onFocusCapture={openNow}
          // A tap inside also blurs the last used link, which would close the menu again
          onClickCapture={cancelClose}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) scheduleClose();
          }}
          className="pointer-events-auto cursor-pointer"
        >
          <FloatingDockDesktop
            items={dockItems}
            orientation="semicircle"
            compact={isMobile}
            activeHref={activeHref}
            theme={activeTheme}
            open={open}
            peek={(isMobile ? 150 : 148) - tuckedOffset}
            onPeekClick={isMobile ? () => setOpen(true) : undefined}
            onNavigate={isMobile ? () => setOpen(false) : undefined}
          />
        </motion.div>
      </div>
    </>
  );
}
