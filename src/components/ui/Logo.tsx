"use client";

import { useEffect, useRef, useState } from "react";
import { eventInfo } from "@/data/event";
import { cn } from "@/lib/utils";

/**
 * IEDC ASIET logo from /public/assets/logos (paths configured in src/data/event.ts),
 * falling back to an understated typographic wordmark if the asset fails to load.
 */
export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <span className={cn("flex items-center gap-2 leading-none", className)} aria-label={eventInfo.logo.alt}>
        <span className={cn("font-display text-2xl tracking-wide", light ? "text-gold" : "text-maroon")}>IEDC</span>
        <span className={cn("h-6 w-px", light ? "bg-gold/50" : "bg-maroon/30")} />
        <span className={cn("font-accent text-xs font-bold tracking-[0.3em]", light ? "text-cream" : "text-ink-soft")}>ASIET</span>
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={img}
      src={light ? eventInfo.logo.lightSrc : eventInfo.logo.src}
      alt={eventInfo.logo.alt}
      width={198}
      height={256}
      className={cn("h-10 w-auto object-contain", className)}
      onError={() => setFailed(true)}
    />
  );
}
