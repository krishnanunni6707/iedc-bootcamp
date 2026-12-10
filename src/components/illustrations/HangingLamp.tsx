import type { CSSProperties } from "react";
import { ArtImage } from "@/components/ui/ArtImage";
import { cn } from "@/lib/utils";

/**
 * The painted brass lamp, hung on a gold chain of `chain` px (on top of the short chain
 * already in the artwork). It sways from the top and its flame casts a soft, breathing glow.
 * Size it with a width class (the height follows the artwork).
 */
export function HangingLamp({ chain = 60, className, style, delay = "0s" }: { chain?: number; className?: string; style?: CSSProperties; delay?: string }) {
  return (
    <div aria-hidden="true" className={cn("animate-sway pointer-events-none", className)} style={{ animationDelay: delay, ...style }}>
      <div
        className="mx-auto w-[2px]"
        style={{
          height: chain,
          background: "repeating-linear-gradient(180deg, #b8862b 0 5px, #7a5418 5px 6px, transparent 6px 8px)",
        }}
      />
      <div className="relative">
        {/* warm light from the flame (at ~66% of the artwork's height) */}
        <span
          className="animate-glow absolute left-1/2 top-[66%] aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,196,92,.55) 0%, rgba(255,170,60,.22) 35%, transparent 65%)" }}
        />
        <ArtImage name="lamp" sizes="140px" className="w-full" imgClassName="drop-shadow-[0_10px_14px_rgba(87,5,11,0.35)]" />
      </div>
    </div>
  );
}

export const RAIL = 14; // px: height of the brass rail band at the top of the section

/** brass rail fixed to the top edge, running in from the side and ending in a knob; the lamps hang from it */
export function LampRail({ side, reach, className }: { side: "left" | "right"; reach: string; className?: string }) {
  return (
    <div className={`absolute top-0 ${className ?? ""}`} style={{ [side]: 0, width: reach, height: RAIL }}>
      {/* wall bracket plate */}
      <span className="absolute top-0 h-full w-full" style={{ [side]: 0 }}>
        <span
          className="absolute top-[3px] h-[6px] rounded-full shadow-[0_3px_5px_rgba(87,5,11,.35)]"
          style={{ left: side === "left" ? 0 : 8, right: side === "left" ? 8 : 0, background: "linear-gradient(180deg,#F6D27A 0%,#C8962F 45%,#8A5A17 100%)" }}
        />
        {/* finial knob at the open end */}
        <span
          className="absolute top-0 h-3 w-3 rounded-full shadow-[0_2px_4px_rgba(87,5,11,.4)]"
          style={{ [side === "left" ? "right" : "left"]: 0, background: "radial-gradient(circle at 35% 35%,#FFE7A3,#C8962F 55%,#7A5418)" }}
        />
      </span>
    </div>
  );
}

/** y (px from the section top) of the rail's centre line: place a lamp wrapper here and put a <LampRing /> at its top */
export const LAMP_HOOK_Y = 6;

/** the small brass ring a lamp's chain hangs from (sits centred on the wrapper's top edge) */
export function LampRing() {
  return <span className="absolute left-1/2 top-0 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#9a6a1c]" />;
}
