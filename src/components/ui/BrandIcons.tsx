import type { SVGProps } from "react";

/* Simple brand marks (lucide no longer ships brand icons). */
type P = SVGProps<SVGSVGElement>;
const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const InstagramIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);
export const LinkedinIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
export const YoutubeIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true">
    <path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49 49 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49 49 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />
  </svg>
);
export const XIcon = (p: P) => (
  <svg {...base} {...p} aria-hidden="true">
    <path d="M4 4l16 16M20 4 4 20" />
  </svg>
);

export const socialIcon: Record<string, (p: P) => React.ReactElement> = {
  Instagram: InstagramIcon,
  LinkedIn: LinkedinIcon,
  YouTube: YoutubeIcon,
  X: XIcon,
};
