import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "royal" | "gold" | "ghost";

const base =
  "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-3 font-accent text-xs font-bold tracking-[0.14em] sm:px-7 sm:py-3.5 sm:text-sm uppercase transition-[transform,box-shadow,background-color] duration-300 ease-out will-change-transform hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  royal:
    "bg-maroon text-cream border-2 border-gold shadow-[0_10px_24px_-10px_rgba(87,5,11,.8),inset_0_0_0_3px_rgba(87,5,11,1),inset_0_0_0_4px_rgba(249,185,0,.5)] hover:shadow-[0_16px_32px_-12px_rgba(87,5,11,.9),inset_0_0_0_3px_rgba(87,5,11,1),inset_0_0_0_4px_rgba(249,185,0,.8)]",
  gold:
    "text-burgundy border-2 border-burgundy/70 bg-[linear-gradient(180deg,#FFE680_0%,#F9B900_55%,#D58B13_100%)] shadow-[0_10px_24px_-10px_rgba(213,139,19,.9)] hover:shadow-[0_16px_30px_-10px_rgba(213,139,19,1)]",
  ghost: "text-maroon border-2 border-maroon/40 bg-cream/40 hover:bg-cream/80 hover:border-maroon/70",
};

function Shine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/35 opacity-0 transition-all duration-700 ease-out group-hover:left-[120%] group-hover:opacity-100"
    />
  );
}

type Common = { variant?: Variant; children: ReactNode; className?: string };

export function ButtonLink({ variant = "royal", className, children, ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cn(base, variants[variant], className)} {...rest}>
      <Shine />
      <span className="relative flex items-center gap-2">{children}</span>
    </a>
  );
}

export function Button({ variant = "royal", className, children, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      <Shine />
      <span className="relative flex items-center gap-2">{children}</span>
    </button>
  );
}
