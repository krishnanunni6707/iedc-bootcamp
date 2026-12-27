import Image from "next/image";
import type { CSSProperties } from "react";
import { artwork, type ArtworkName } from "@/data/artwork";
import { cn } from "@/lib/utils";

/** A decorative painted cutout from `src/data/artwork.ts`, sized by its own aspect ratio. */
export function ArtImage({
  name,
  className,
  imgClassName,
  sizes = "50vw",
  priority = false,
  fetchPriority,
  style,
}: {
  name: ArtworkName;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  style?: CSSProperties;
}) {
  const art = artwork[name];
  // next/image `fill` needs a positioned box; keep a caller's absolute/fixed/sticky positioning
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className ?? "");
  return (
    <div className={cn(!positioned && "relative", className)} style={{ aspectRatio: `${art.width} / ${art.height}`, ...style }} aria-hidden="true">
      <Image
        src={art.src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={fetchPriority}
        draggable={false}
        className={cn("select-none object-contain", imgClassName)}
      />
    </div>
  );
}
