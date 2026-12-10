import { cn } from "@/lib/utils";

/**
 * Gold divider: a lotus bloom on a jewelled diamond, flanked by paisley curls and
 * twin rules with bead ends. Paths marked data-draw are drawn on scroll by `drawStrokes`.
 */
export function OrnamentalDivider({ className, color = "#D58B13", light = false }: { className?: string; color?: string; light?: boolean }) {
  const c = light ? "#F9B900" : color;
  const gem = light ? "#FFF4B8" : "#800D12";
  const tint = light ? "rgba(249,185,0,.16)" : "rgba(213,139,19,.14)";
  return (
    <svg viewBox="0 0 400 48" className={cn("h-9 w-64 sm:w-80", className)} fill="none" aria-hidden="true">
      {/* twin rules */}
      <path data-draw d="M14 24 H 140" stroke={c} strokeWidth={1.5} strokeLinecap="round" />
      <path data-draw d="M260 24 H 386" stroke={c} strokeWidth={1.5} strokeLinecap="round" />
      <path data-draw d="M44 30 H 132" stroke={c} strokeWidth={0.8} opacity={0.55} strokeLinecap="round" />
      <path data-draw d="M268 30 H 356" stroke={c} strokeWidth={0.8} opacity={0.55} strokeLinecap="round" />
      {/* paisley curls */}
      <path data-draw d="M140 24 C 146 14 158 12 164 18 C 169 23 164 30 158 27 C 154 25 156 20 160 21" stroke={c} strokeWidth={1.3} strokeLinecap="round" />
      <path data-draw d="M260 24 C 254 14 242 12 236 18 C 231 23 236 30 242 27 C 246 25 244 20 240 21" stroke={c} strokeWidth={1.3} strokeLinecap="round" />
      {/* diamond */}
      <path data-draw d="M200 14 L 216 30 L 200 46 L 184 30 Z" stroke={c} strokeWidth={1.4} fill={tint} />
      <path d="M200 23 L 207 30 L 200 37 L 193 30 Z" fill={c} />
      <circle cx={200} cy={30} r={2.2} fill={gem} />
      {/* lotus bloom */}
      <path data-draw d="M200 15 C 193 9 193 3 200 0 C 207 3 207 9 200 15 Z" stroke={c} strokeWidth={1.2} fill={tint} />
      <path data-draw d="M198 15 C 189 14 184 8 185 4 C 191 4 197 8 198 15 Z" stroke={c} strokeWidth={1.1} />
      <path data-draw d="M202 15 C 211 14 216 8 215 4 C 209 4 203 8 202 15 Z" stroke={c} strokeWidth={1.1} />
      {/* side leaves */}
      <path data-draw d="M184 30 C 176 22 168 23 166 30 C 168 37 176 38 184 30 Z" stroke={c} strokeWidth={1.1} />
      <path data-draw d="M216 30 C 224 22 232 23 234 30 C 232 37 224 38 216 30 Z" stroke={c} strokeWidth={1.1} />
      {/* beads */}
      <circle cx={8} cy={24} r={3} fill={c} />
      <circle cx={392} cy={24} r={3} fill={c} />
      <circle cx={38} cy={30} r={1.6} fill={c} opacity={0.7} />
      <circle cx={362} cy={30} r={1.6} fill={c} opacity={0.7} />
      <circle cx={172} cy={41} r={1.4} fill={c} />
      <circle cx={228} cy={41} r={1.4} fill={c} />
    </svg>
  );
}
