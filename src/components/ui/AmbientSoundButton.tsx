"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useIntroDone } from "@/hooks/useIntro";
import {
  getAmbientSoundOn,
  getServerAmbientSound,
  initAmbientBackgroundSound,
  subscribeAmbientSound,
  toggleAmbientSound,
} from "@/lib/sound";
import { cn } from "@/lib/utils";

/**
 * Compact ornate liquid-filled orb toggle for the site's background ambient wind audio.
 * Liquid rises & waves softly in gold when ON, and drains calm to the base when OFF.
 */
export function AmbientSoundButton() {
  const done = useIntroDone();
  const isOn = useSyncExternalStore(
    subscribeAmbientSound,
    getAmbientSoundOn,
    getServerAmbientSound,
  );

  useEffect(() => {
    if (done) initAmbientBackgroundSound();
  }, [done]);

  if (!done) return null;

  return (
    <button
      type="button"
      data-ambient-toggle
      onClick={toggleAmbientSound}
      aria-pressed={isOn}
      aria-label={isOn ? "Turn off background sound" : "Turn on background sound"}
      title={isOn ? "Background sound: On" : "Background sound: Off"}
      className={cn(
        "group fixed bottom-4 right-4 z-50 grid h-11 w-11 place-items-center overflow-hidden rounded-full border-2 border-gold-deep bg-cream/90 shadow-[0_12px_28px_-8px_rgba(87,5,11,0.58)] backdrop-blur-sm transition-all duration-300 ease-out hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon sm:bottom-6 sm:right-6 sm:h-12 sm:w-12",
      )}
    >
      {/* Inner recessed hairline ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-20 rounded-full border border-gold-deep/45"
      />

      {/* Rising / draining liquid vessel inside the orb */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-0 transition-[height,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isOn ? "h-[74%] opacity-100" : "h-[16%] opacity-45",
        )}
      >
        <span className="absolute inset-0 bg-[linear-gradient(180deg,#FFE46E_0%,#F9B900_48%,#D58B13_100%)]" />
        <svg
          viewBox="0 0 120 18"
          preserveAspectRatio="none"
          className={cn(
            "pointer-events-none absolute -top-2.5 left-0 h-3 w-[200%]",
            isOn ? "animate-liquid-wave" : "",
          )}
        >
          <path
            d="M0 9 Q 15 1, 30 9 T 60 9 T 90 9 T 120 9 L 120 18 L 0 18 Z"
            fill="#FFE675"
          />
        </svg>
        {/* Tiny golden shimmer highlight inside the liquid when active */}
        {isOn && (
          <span className="animate-pulse absolute bottom-2 left-3 h-1.5 w-1.5 rounded-full bg-cream/80" />
        )}
      </span>

      {/* Sound status glyph */}
      <span className="relative z-10 flex items-center justify-center text-burgundy drop-shadow-[0_1px_2px_rgba(255,248,225,0.85)] transition-transform duration-300 group-hover:scale-105">
        {isOn ? <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" /> : <VolumeX size={18} strokeWidth={2.2} aria-hidden="true" />}
      </span>
    </button>
  );
}
