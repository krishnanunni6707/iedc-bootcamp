import type { ReactNode } from "react";
import { ScrollTextReveal } from "@/components/animation/ScrollTextReveal";
import { cn } from "@/lib/utils";
import { OrnamentalDivider } from "./OrnamentalDivider";

/**
 * Section heading used across the site. Child elements carry `sh-*` classes so
 * each section's scroll timeline can reveal them consistently, paired with bidirectional
 * `ScrollTextReveal` word splitting on string headings.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  light = false,
  className,
  id,
  titleInBeat = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  light?: boolean;
  className?: string;
  id?: string;
  titleInBeat?: boolean;
}) {
  return (
    <header
      data-scene-title-source={titleInBeat && typeof title === "string" ? title : undefined}
      className={cn("sh relative", align === "center" ? "text-center" : "text-left", className)}
    >
      {eyebrow && (
        <p
          className={cn(
            "sh-eyebrow",
            // The big title only plays during the transition, so the section's plain name takes its place afterwards
            titleInBeat
              ? "mb-1 font-heading text-[clamp(1.6rem,2.8vw,2.4rem)] leading-tight"
              : "mb-3 font-accent text-xs font-bold tracking-[0.42em] uppercase sm:text-sm",
            light ? "text-gold" : titleInBeat ? "text-maroon" : "text-terracotta",
          )}
        >
          {eyebrow}
        </p>
      )}
      {!titleInBeat && (
        <div className="overflow-hidden pb-2">
          <h2
            id={id}
            aria-label={typeof title === "string" ? title : undefined}
            className={cn(
              "sh-title font-heading text-[clamp(2.1rem,5.4vw,4rem)] leading-[1.08]",
              light ? "text-cream" : "text-maroon",
            )}
          >
            {typeof title === "string" ? <ScrollTextReveal text={title} /> : title}
          </h2>
        </div>
      )}
      <OrnamentalDivider className={cn("sh-divider", titleInBeat ? "mt-1" : "mt-3", align === "center" ? "mx-auto" : "")} light={light} />
      {subtitle && (
        <p
          className={cn(
            "sh-sub max-w-2xl text-base leading-relaxed sm:text-lg",
            titleInBeat ? "mt-2" : "mt-5",
            align === "center" && "mx-auto",
            light ? "text-cream/85" : "text-ink-soft",
          )}
        >
          {subtitle}
        </p>
      )}
    </header>
  );
}
