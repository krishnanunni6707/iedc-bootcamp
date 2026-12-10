"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { navLinks } from "@/data/navigation";
import { Logo } from "@/components/ui/Logo";
import { useIntroDone } from "@/hooks/useIntro";
import { useSceneState } from "@/hooks/useSceneState";
import { cn } from "@/lib/utils";

/** Which nav item lights up for each section id */
const sectionToNav: Record<string, string> = {
  home: "#home",
  about: "#about",
  events: "#events",
  tracks: "#events",
  schedule: "#schedule",
  speakers: "#schedule",
  sponsors: "",
  register: "",
  team: "",
  venue: "",
  faq: "#faq",
  contact: "#faq",
  footer: "#faq",
};

function Diamond() {
  return <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold-deep/70" />;
}

export function Navbar() {
  const revealed = useIntroDone();
  const { stageEnabled, activeId } = useSceneState();
  const [fallbackActive, setFallbackActive] = useState("#home");
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveringPanel = useRef(false);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      if (!hoveringPanel.current) setOpen(false);
    }, 280);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  useEffect(() => {
    if (!revealed) return;
    // Open side drawer naturally when the cursor approaches the right edge of the screen
    const onMove = (e: MouseEvent) => {
      if (e.clientX >= window.innerWidth - 36) {
        cancelClose();
        setOpen(true);
      } else if (!hoveringPanel.current && e.clientX < window.innerWidth - 260) {
        scheduleClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("keydown", onKey);
      cancelClose();
    };
  }, [revealed, cancelClose, scheduleClose]);

  useEffect(() => {
    if (stageEnabled) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const nav = sectionToNav[e.target.id];
            if (nav !== undefined) setFallbackActive(nav);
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

  const active = stageEnabled ? (sectionToNav[activeId] ?? "#home") : fallbackActive;

  if (!revealed) return null;

  return (
    <div className="pointer-events-none fixed inset-y-0 right-0 z-50 flex items-center">
      {/* Ultra-slim, whisper-quiet right edge indicator / tap target (no constant bulky button) */}
      {!open && (
        <button
          type="button"
          aria-label="Open site navigation"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          onMouseEnter={() => {
            cancelClose();
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="pointer-events-auto group relative flex h-28 w-6 items-center justify-end pr-0.5 focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className="flex h-20 w-[5px] flex-col items-center justify-center gap-1.5 rounded-l-full bg-maroon/40 transition-all duration-300 group-hover:w-2 group-hover:bg-maroon/80 group-focus-visible:w-2 group-focus-visible:bg-maroon"
          >
            <span className="h-1 w-1 rounded-full bg-gold/80" />
            <span className="h-3.5 w-[2px] rounded-full bg-gold" />
            <span className="h-1 w-1 rounded-full bg-gold/80" />
          </span>
        </button>
      )}

      {/* Slide-in Royal Side Navigation Rail */}
      <AnimatePresence>
        {open && (
          <motion.aside
            aria-label="Site navigation drawer"
            initial={{ x: "105%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "105%", opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => {
              hoveringPanel.current = true;
              cancelClose();
            }}
            onMouseLeave={() => {
              hoveringPanel.current = false;
              scheduleClose();
            }}
            className="bg-cream-paper pointer-events-auto relative mr-2 flex w-60 flex-col rounded-3xl border-2 border-gold-deep/65 px-5 py-6 shadow-[0_24px_56px_-18px_rgba(87,5,11,0.55)] backdrop-blur-md sm:mr-3"
          >
            <div className="flex items-center justify-between border-b border-gold-deep/30 pb-4">
              <a
                href="#home"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-md"
                aria-label="IEDC ASIET — back to top"
              >
                <Logo />
              </a>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full border border-gold-deep/40 text-maroon transition hover:bg-maroon hover:text-gold"
              >
                <X size={15} />
              </button>
            </div>

            <nav aria-label="Primary" className="mt-4">
              <ul className="flex flex-col gap-1.5">
                {navLinks.map((l, i) => {
                  const isActive = active === l.href;
                  return (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive ? "location" : undefined}
                        className={cn(
                          "relative isolate flex items-center justify-between rounded-full px-4 py-2.5 font-accent text-xs font-bold tracking-[0.18em] uppercase transition-colors",
                          isActive ? "text-cream" : "text-maroon hover:bg-gold/15 hover:text-terracotta",
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="side-nav-active"
                            className="absolute inset-0 -z-10 rounded-full border border-gold bg-maroon shadow-[inset_0_0_0_2px_rgba(87,5,11,1),inset_0_0_0_3px_rgba(249,185,0,.45)]"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          />
                        )}
                        <span className="flex items-center gap-2.5">
                          <Compass size={13} className={cn(isActive ? "text-gold" : "text-terracotta/75")} aria-hidden="true" />
                          {l.label}
                        </span>
                        {i > 0 && isActive && <Diamond />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-gold-deep/25 pt-3.5 font-accent text-[0.62rem] font-bold tracking-[0.28em] text-terracotta/85 uppercase">
              <Diamond />
              Royal Navigator
              <Diamond />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
