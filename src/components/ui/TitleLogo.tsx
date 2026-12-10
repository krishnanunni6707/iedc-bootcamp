/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, Ref } from "react";
import { titleArt } from "@/data/title";
import { cn } from "@/lib/utils";

/**
 * The IEDC BOOTCAMP title artwork, kept whole (never sliced).
 *
 * "Gold ink" reveal: the artwork (`.title-art`) is masked by a soft diagonal gradient whose
 * position is the CSS variable `--ink` on `.title-logo` (-20% = hidden, 120% = fully shown;
 * the default is fully shown). A glowing band (`.title-ink-edge`), clipped to the lettering,
 * rides on the reveal front. Animate `--ink` with `inkReveal()` from `@/lib/animations`.
 *
 * portal = true layers the "portal" variant (hollow O) underneath, with the full artwork on top
 * as a removable plug (`.title-plug`) — fading the plug opens the hole of the O.
 */
export function TitleLogo({
  className,
  portal = false,
  priority = false,
  boxRef,
  partClassName,
  style,
}: {
  className?: string;
  portal?: boolean;
  priority?: boolean;
  boxRef?: Ref<HTMLDivElement>;
  /** extra class for the artwork layer (e.g. an entrance-animation hook) */
  partClassName?: string;
  style?: CSSProperties;
}) {
  const img = (src: string, extra?: string, label = false) => (
    <img
      src={src}
      alt={label ? titleArt.alt : ""}
      aria-hidden={label ? undefined : true}
      width={titleArt.width}
      height={titleArt.height}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
      className={cn("absolute inset-0 h-full w-full select-none", extra)}
    />
  );
  const artMask = {
    WebkitMaskImage: `url(${titleArt.src})`,
    maskImage: `url(${titleArt.src})`,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
  } as const;
  return (
    <div
      ref={boxRef}
      className={cn("title-logo relative", className)}
      style={{ aspectRatio: `${titleArt.width} / ${titleArt.height}`, ...style }}
    >
      {/* accessible name lives on a single invisible copy */}
      {img(titleArt.src, "opacity-0", true)}
      <div className={cn("title-art absolute inset-0", partClassName)}>
        {portal && img(titleArt.portalSrc)}
        {img(titleArt.src, portal ? "title-plug" : undefined)}
      </div>
      {/* the wet, glowing front of the gold ink */}
      <span aria-hidden="true" className="title-ink-edge pointer-events-none absolute inset-0 opacity-0" style={artMask} />
      {/* glossy light sweep, masked to the artwork */}
      <span
        aria-hidden="true"
        className="title-shine pointer-events-none absolute inset-0 opacity-0"
        style={{
          background: "linear-gradient(105deg, transparent 38%, rgba(255,255,240,.85) 50%, transparent 62%)",
          backgroundSize: "260% 100%",
          backgroundPosition: "130% 0",
          mixBlendMode: "soft-light",
          ...artMask,
        }}
      />
    </div>
  );
}
