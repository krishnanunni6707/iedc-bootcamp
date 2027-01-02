import { speakers } from "@/data/speakers";
import { otherSponsors, titleSponsor } from "@/data/sponsors";

export type RevealDirection = "bottom" | "top" | "left" | "right";

export type TitleRevealConfig = {
  /** ID shared by the section's aria-labelledby and its title-beat heading */
  titleId: string;
};

export type SceneGroupItem = {
  /** CSS selector scoped within the scene's `[data-scene-layer]` */
  selector: string;
  /** Deterministic entry direction (exit mirrors this axis cleanly) */
  from: RevealDirection;
  /** Travel distance on desktop in px (60-140); mobile auto-scales to 30-60px */
  distance?: number;
  /** Special entrance behavior (e.g. mascot dropping from screen top + land thud & cloud smoke) */
  kind?: "mascotDrop";
};

export type SceneGroup = {
  id: string;
  /** Relative slice weight (default 1 -> `TUNING.perGroupLength` vh) */
  weight?: number;
  items: SceneGroupItem[];
};

export type SceneConfig = {
  id: string;
  navHref: string;
  /** Title-First reveal config (always plays first before any other scene group) */
  title?: TitleRevealConfig;
  groups: SceneGroup[];
  /** Continuous internal vertical flow scroll (Schedule itinerary) */
  hasFlow?: boolean;
  /** Gentle internal pan only when content height exceeds 100dvh (e.g. mobile About/Gallery/FAQ) */
  autoFlow?: boolean;
};

/**
 * Tuning constants for Title-First Text Reveal, Sequential Group Reveal,
 * and ordered mirrored Scene Exits.
 */
export const TUNING = {
  /** Scroll distance for each title beat and its content reveal. */
  titleBeatVh: 220,
  titleContentStart: 0.8,
  perGroupLength: 55,
  mobilePerGroupLength: 45,
  holdShare: 0.2,
  stagger: 0.12,
  /** Margin after a completed section. Keep it short: it is scroll that shows nothing (one notch leaves it) */
  sceneEndHold: 20,
  mobileSceneEndHold: 20,
  exitLength: 45,
  mobileExitLength: 34,
  scheduleFlowVh: 240,
  mobileScheduleFlowVh: 260,
  homeHoldVh: 20,
  mobileHomeHoldVh: 20,
  softPauseMs: 250,
  softPauseLerp: 0.035,
  baseLerp: 0.11,
  /** Scroll stopped mid-transition: wait this long, then finish it at this pace */
  settleIdleMs: 160,
  settleSecPerVh: 1.5,
  settleMaxSec: 3.8,
  /** The same pace on touch screens */
  touchSettleSecPerVh: 2,
  touchSettleMaxSec: 5,
  /** After a move lands, swipes stay ignored until its last pieces have settled */
  touchRestMs: 600,
  /** Finger travel that counts as a swipe */
  swipePx: 12,
  /** How far a flick inside a tall section keeps rolling, in ms of its speed */
  flickMs: 250,
  /** Menu jump to a distant scene: one side of the cross-fade */
  jumpFadeMs: 420,
  /** How long after a finished move leftover trackpad momentum is ignored */
  momentumMs: 1200,
} as const;

function makeTitleConfig(titleId: string): TitleRevealConfig {
  return { titleId };
}

/**
 * Master scene order, Title-First configs, and small sequential reveal groups
 * (1-2 pieces per group; row/set for Gallery & FAQ).
 */
const ALL_SCENES: SceneConfig[] = [
  {
    id: "home",
    navHref: "#home",
    groups: [
      {
        id: "title",
        items: [
          { selector: "#hero-title", from: "top", distance: 90 },
          { selector: ".hero-info", from: "bottom", distance: 60 },
        ],
      },
      {
        id: "hero-props",
        items: [
          { selector: ".hero-palace-wrap, .hero-lantern, .hero-ensemble-wrap", from: "right", distance: 120 },
          { selector: ".hero-pavilion-wrap, .hero-elephant-wrap, .hero-bed > div, .hero-fore > *, .hero-wave", from: "left", distance: 120 },
        ],
      },
    ],
  },
  {
    id: "about",
    navHref: "#about",
    autoFlow: true,
    title: makeTitleConfig("about-title"),
    groups: [
      {
        id: "banner-crest",
        weight: 0.9,
        items: [
          { selector: ".about-banner", from: "top", distance: 65 },
          { selector: ".about-window", from: "left", distance: 110 },
        ],
      },
      {
        id: "sub-purpose",
        items: [
          { selector: "#about .sh-sub", from: "bottom", distance: 75 },
          { selector: ".about-purpose", from: "bottom", distance: 95 },
        ],
      },
      {
        id: "stats-cta",
        items: [
          { selector: ".about-stats", from: "left", distance: 90 },
          { selector: ".about-cta", from: "bottom", distance: 80 },
        ],
      },
      {
        id: "camel-prop",
        weight: 0.75,
        items: [{ selector: ".about-camel", from: "right", distance: 120 }],
      },
    ],
  },
  {
    id: "events",
    navHref: "#events",
    autoFlow: true,
    title: makeTitleConfig("exp-title"),
    groups: [
      {
        id: "intro",
        weight: 0.9,
        items: [
          { selector: "#events .sh-sub", from: "bottom", distance: 75 },
          { selector: ".exp-backdrop", from: "bottom", distance: 70 },
        ],
      },
      {
        id: "cards-1-2",
        items: [{ selector: ".exp-cell:nth-child(-n+2)", from: "bottom", distance: 110 }],
      },
      {
        id: "cards-3-4",
        items: [{ selector: ".exp-cell:nth-child(n+3)", from: "bottom", distance: 110 }],
      },
      {
        id: "mascot-props",
        weight: 0.9,
        items: [
          { selector: "#events .mascot-idle", from: "top", kind: "mascotDrop" },
          { selector: ".exp-vine", from: "right", distance: 120 },
        ],
      },
    ],
  },
  {
    id: "schedule",
    navHref: "#schedule",
    autoFlow: true,
    title: makeTitleConfig("schedule-title"),
    groups: [
      {
        id: "intro-list",
        weight: 0.85,
        items: [
          { selector: "#schedule .sh-sub", from: "bottom", distance: 70 },
          { selector: ".schedule-list", from: "left", distance: 80 },
        ],
      },
      {
        id: "orbit-stage",
        weight: 1.15,
        items: [{ selector: ".schedule-orbit-stage", from: "bottom", distance: 90 }],
      },
    ],
  },
  {
    id: "speakers",
    navHref: "#speakers",
    autoFlow: true,
    title: makeTitleConfig("speakers-title"),
    groups: [
      {
        id: "intro-lotus",
        weight: 0.9,
        items: [
          { selector: "#speakers .sh-sub", from: "bottom", distance: 75 },
          { selector: ".speakers-lotus", from: "top", distance: 70 },
        ],
      },
      {
        id: "speakers-1-2",
        items: [{ selector: ".speaker-card:nth-child(-n+2)", from: "bottom", distance: 105 }],
      },
      {
        id: "speakers-3-4",
        items: [{ selector: ".speaker-card:nth-child(n+3)", from: "bottom", distance: 105 }],
      },
      {
        id: "moons-props",
        weight: 0.9,
        items: [
          { selector: ".speakers-moon-l", from: "left", distance: 110 },
          { selector: ".speakers-moon-r", from: "right", distance: 110 },
        ],
      },
    ],
  },
  {
    id: "sponsors",
    navHref: "#sponsors",
    autoFlow: true,
    title: makeTitleConfig("sponsors-title"),
    groups: [
      {
        id: "intro",
        weight: 0.8,
        items: [{ selector: "#sponsors .sh-sub", from: "bottom", distance: 70 }],
      },
      {
        id: "title-sponsor",
        weight: 1.05,
        items: [{ selector: ".sponsor-title-card", from: "bottom", distance: 105 }],
      },
      {
        id: "marquee",
        items: [{ selector: ".sponsor-marquee-wrap", from: "bottom", distance: 90 }],
      },
      {
        id: "balconies",
        weight: 0.9,
        items: [
          { selector: ".sponsors-jharokha-l", from: "left", distance: 110 },
          { selector: ".sponsors-jharokha-r", from: "right", distance: 110 },
        ],
      },
      {
        id: "mascot",
        weight: 0.85,
        items: [{ selector: "#sponsors .mascot-idle", from: "top", kind: "mascotDrop" }],
      },
    ],
  },
  {
    id: "register",
    navHref: "#register",
    autoFlow: true,
    title: makeTitleConfig("register-title"),
    groups: [
      {
        id: "desc",
        weight: 0.85,
        items: [{ selector: ".reg-desc", from: "bottom", distance: 75 }],
      },
      {
        id: "perks",
        items: [{ selector: ".reg-perks", from: "bottom", distance: 95 }],
      },
      {
        id: "cta-mascot",
        items: [
          { selector: ".reg-cta", from: "bottom", distance: 80 },
          { selector: "#register .mascot-idle", from: "top", kind: "mascotDrop" },
        ],
      },
    ],
  },
  {
    id: "gallery",
    navHref: "#gallery",
    autoFlow: true,
    title: makeTitleConfig("gallery-title"),
    groups: [
      {
        id: "intro",
        weight: 0.8,
        items: [{ selector: "#gallery .sh-sub", from: "bottom", distance: 70 }],
      },
      {
        id: "photos",
        items: [{ selector: ".gallery-item", from: "bottom", distance: 100 }],
      },
    ],
  },
  {
    id: "venue",
    navHref: "#venue",
    autoFlow: true,
    title: makeTitleConfig("venue-title"),
    groups: [
      {
        id: "address-desc",
        items: [
          { selector: ".venue-address", from: "left", distance: 80 },
          { selector: ".venue-desc", from: "left", distance: 80 },
        ],
      },
      {
        id: "cta-only",
        weight: 0.75,
        items: [{ selector: ".venue-cta", from: "bottom", distance: 75 }],
      },
      {
        id: "map-skyline",
        weight: 1.05,
        items: [
          { selector: ".venue-map", from: "right", distance: 120 },
          { selector: ".venue-skyline", from: "bottom", distance: 85 },
        ],
      },
    ],
  },
  {
    id: "faq",
    navHref: "#faq",
    autoFlow: true,
    title: makeTitleConfig("faq-title"),
    groups: [
      {
        id: "intro",
        weight: 0.8,
        items: [{ selector: "#faq .sh-sub", from: "bottom", distance: 70 }],
      },
      {
        id: "questions-1-4",
        weight: 1.15,
        items: [{ selector: ".faq-item:nth-child(-n+4)", from: "bottom", distance: 95 }],
      },
      {
        id: "questions-5-7-mascot",
        weight: 1.1,
        items: [
          { selector: ".faq-item:nth-child(n+5)", from: "bottom", distance: 95 },
          { selector: "#faq .mascot-idle", from: "top", kind: "mascotDrop" },
        ],
      },
    ],
  },
  {
    id: "contact",
    navHref: "#contact",
    autoFlow: true,
    title: makeTitleConfig("contact-title"),
    groups: [
      {
        id: "mascot-primary",
        items: [
          { selector: "#contact .mascot-idle", from: "top", kind: "mascotDrop" },
          { selector: ".contact-primary", from: "bottom", distance: 100 },
        ],
      },
      {
        id: "social-1-2",
        weight: 0.9,
        items: [{ selector: ".contact-social:nth-child(-n+2)", from: "bottom", distance: 95 }],
      },
      {
        id: "social-3-4",
        weight: 0.9,
        items: [{ selector: ".contact-social:nth-child(n+3)", from: "bottom", distance: 95 }],
      },
      {
        id: "companions",
        weight: 0.85,
        items: [
          { selector: ".contact-camel", from: "left", distance: 115 },
          { selector: ".contact-elephant", from: "right", distance: 115 },
        ],
      },
    ],
  },
  {
    id: "footer",
    navHref: "#footer",
    autoFlow: true,
    groups: [
      {
        id: "skyline-title",
        items: [
          { selector: ".footer-skyline", from: "bottom", distance: 80 },
          { selector: ".footer-title", from: "bottom", distance: 90 },
        ],
      },
      {
        id: "cols-1-2",
        weight: 0.95,
        items: [{ selector: ".footer-col:nth-child(-n+2)", from: "bottom", distance: 85 }],
      },
      {
        id: "cols-3-4",
        weight: 0.95,
        items: [{ selector: ".footer-col:nth-child(n+3)", from: "bottom", distance: 85 }],
      },
      {
        id: "bottom-bar",
        weight: 0.65,
        items: [{ selector: ".footer-bottom", from: "bottom", distance: 60 }],
      },
    ],
  },
];

const EMPTY_SECTIONS = new Set([
  ...(speakers.length ? [] : ["speakers"]),
  ...(titleSponsor || otherSponsors.length ? [] : ["sponsors"]),
]);

/** Sections with nothing to show yet are left out of the page. */
export const SCENES = ALL_SCENES.filter((s) => !EMPTY_SECTIONS.has(s.id));

/** Converts direction + desktop travel distance into viewport-scaled deterministic (x, y) offset. */
export function getDirectionalOffset(from: RevealDirection, distance = 90, mobile = false): { x: number; y: number } {
  const desktopD = Math.min(140, Math.max(60, distance));
  const d = mobile ? Math.round(30 + ((desktopD - 60) / 80) * 30) : desktopD;
  switch (from) {
    case "left":
      return { x: -d, y: 0 };
    case "right":
      return { x: d, y: 0 };
    case "top":
      return { x: 0, y: -d };
    case "bottom":
    default:
      return { x: 0, y: d };
  }
}

/** Computes each scene's scroll length; title exits overlap the following scene's opening beat. */
export function getSceneScrollVh(cfg: SceneConfig, index: number, totalScenes: number, mobile: boolean): number {
  const perGroup = mobile ? TUNING.mobilePerGroupLength : TUNING.perGroupLength;
  const hasNext = index < totalScenes - 1;
  const endHoldVh = hasNext ? (mobile ? TUNING.mobileSceneEndHold : TUNING.sceneEndHold) : 0;

  if (index === 0) {
    return mobile ? TUNING.mobileHomeHoldVh : TUNING.homeHoldVh;
  }

  if (cfg.title) return TUNING.titleBeatVh + endHoldVh;

  const groupSum = cfg.groups.reduce((acc, g) => acc + (g.weight ?? 1), 0) * perGroup;
  const flowVh = cfg.hasFlow ? (mobile ? TUNING.mobileScheduleFlowVh : TUNING.scheduleFlowVh) : 0;
  return Math.round(groupSum + flowVh + endHoldVh);
}
