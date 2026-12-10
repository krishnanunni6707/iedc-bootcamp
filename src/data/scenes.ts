export type RevealDirection = "bottom" | "top" | "left" | "right";

export type TitleRevealConfig = {
  /** Heading element selector scoped inside the scene layer */
  titleSelector: string;
  /** Eyebrow label selector (default `.sh-eyebrow`) */
  eyebrowSelector?: string;
  /** Ornamental divider selector (default `.sh-divider`) */
  dividerSelector?: string;
  /** Title block scroll slice in vh on desktop (default TUNING.titleSlice) */
  sliceVh?: number;
  /** Title block scroll slice in vh on mobile (default TUNING.mobileTitleSlice) */
  mobileSliceVh?: number;
  /** Per-unit stagger on desktop (default TUNING.titleCharStagger) */
  stagger?: number;
  /** Per-unit stagger on mobile (default TUNING.titleWordStagger) */
  mobileStagger?: number;
  /** Split granularity on desktop; mobile always uses "word" */
  mode?: "char" | "word";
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
  /** Gentle internal pan only when content height exceeds 100dvh (e.g. mobile About/Team/FAQ) */
  autoFlow?: boolean;
};

/**
 * Tuning constants for Title-First Text Reveal, Sequential Group Reveal,
 * and ordered mirrored Scene Exits.
 */
export const TUNING = {
  titleSlice: 60,
  mobileTitleSlice: 45,
  /** Portion of title slice spent revealing (0-70% reveal, 70-100% hold) */
  titleRevealShare: 0.7,
  titleCharStagger: 0.03,
  titleWordStagger: 0.08,
  titleMode: "char" as "char" | "word",
  mobileTitleMode: "word" as "char" | "word",
  perGroupLength: 55,
  mobilePerGroupLength: 45,
  holdShare: 0.2,
  stagger: 0.12,
  /** Extra settled dwell (~2 wheel scrolls) after a section finishes before EXIT starts */
  sceneEndHold: 110,
  mobileSceneEndHold: 85,
  exitLength: 45,
  mobileExitLength: 34,
  scheduleFlowVh: 240,
  mobileScheduleFlowVh: 260,
  homeHoldVh: 65,
  mobileHomeHoldVh: 50,
  softPauseMs: 250,
  softPauseLerp: 0.035,
  baseLerp: 0.11,
} as const;

function makeTitleConfig(
  titleSelector: string,
  eyebrowSelector = ".sh-eyebrow",
  dividerSelector = ".sh-divider",
): TitleRevealConfig {
  return {
    titleSelector,
    eyebrowSelector,
    dividerSelector,
    sliceVh: TUNING.titleSlice,
    mobileSliceVh: TUNING.mobileTitleSlice,
    stagger: TUNING.titleCharStagger,
    mobileStagger: TUNING.titleWordStagger,
    mode: TUNING.titleMode,
  };
}

/**
 * Master scene order, Title-First configs, and small sequential reveal groups
 * (1-2 pieces per group; row/set for Team & FAQ).
 */
export const SCENES: SceneConfig[] = [
  {
    id: "home",
    navHref: "#home",
    groups: [
      {
        id: "title",
        items: [{ selector: "#hero-title", from: "top", distance: 90 }],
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
    title: makeTitleConfig("#about-title", "#about .sh-eyebrow", "#about .sh-divider"),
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
    title: makeTitleConfig("#exp-title", "#events .sh-eyebrow", "#events .sh-divider"),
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
    title: makeTitleConfig("#schedule-title", "#schedule .sh-eyebrow", "#schedule .sh-divider"),
    groups: [
      {
        id: "intro-mascot",
        weight: 0.85,
        items: [
          { selector: "#schedule .sh-sub", from: "bottom", distance: 70 },
          { selector: "#schedule .mascot-idle", from: "top", kind: "mascotDrop" },
        ],
      },
      {
        id: "globe-stage",
        weight: 1.1,
        items: [
          { selector: ".schedule-globe-panel", from: "bottom", distance: 95 },
          { selector: ".schedule-event-card", from: "right", distance: 90 },
        ],
      },
    ],
  },
  {
    id: "speakers",
    navHref: "#speakers",
    title: makeTitleConfig("#speakers-title", "#speakers .sh-eyebrow", "#speakers .sh-divider"),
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
    title: makeTitleConfig("#sponsors-title", "#sponsors .sh-eyebrow", "#sponsors .sh-divider"),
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
    title: makeTitleConfig("#register-title", "#register .reg-badge", "#register .sh-divider"),
    groups: [
      {
        id: "desc",
        weight: 0.85,
        items: [{ selector: ".reg-desc", from: "bottom", distance: 75 }],
      },
      {
        id: "perks-fee",
        items: [
          { selector: ".reg-perks", from: "bottom", distance: 95 },
          { selector: ".reg-fee", from: "bottom", distance: 70 },
        ],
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
    id: "team",
    navHref: "#team",
    autoFlow: true,
    title: makeTitleConfig("#team-title", "#team .sh-eyebrow", "#team .sh-divider"),
    groups: [
      {
        id: "intro",
        weight: 0.8,
        items: [{ selector: "#team .sh-sub", from: "bottom", distance: 70 }],
      },
      {
        id: "faculty-row",
        items: [
          { selector: ".team-group:nth-child(1) .team-row-head", from: "bottom", distance: 75 },
          { selector: ".team-group:nth-child(1) .team-member", from: "bottom", distance: 100 },
        ],
      },
      {
        id: "iedc-row",
        items: [
          { selector: ".team-group:nth-child(2) .team-row-head", from: "bottom", distance: 75 },
          { selector: ".team-group:nth-child(2) .team-member", from: "bottom", distance: 100 },
        ],
      },
      {
        id: "student-row",
        weight: 1.15,
        items: [
          { selector: ".team-group:nth-child(3) .team-row-head", from: "bottom", distance: 75 },
          { selector: ".team-group:nth-child(3) .team-member", from: "bottom", distance: 100 },
        ],
      },
    ],
  },
  {
    id: "venue",
    navHref: "#venue",
    title: makeTitleConfig("#venue-title", "#venue .sh-eyebrow", "#venue .sh-divider"),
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
    title: makeTitleConfig("#faq-title", "#faq .sh-eyebrow", "#faq .sh-divider"),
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
    title: makeTitleConfig("#contact-title", "#contact .sh-eyebrow", "#contact .sh-divider"),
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

/** Computes a scene's total scroll length (in vh) from Title slice + group weights + optional flow, 2-scroll end hold & exit. */
export function getSceneScrollVh(cfg: SceneConfig, index: number, totalScenes: number, mobile: boolean): number {
  const perGroup = mobile ? TUNING.mobilePerGroupLength : TUNING.perGroupLength;
  const hasNext = index < totalScenes - 1;
  const exitVh = hasNext ? (mobile ? TUNING.mobileExitLength : TUNING.exitLength) : 0;
  const endHoldVh = hasNext ? (mobile ? TUNING.mobileSceneEndHold : TUNING.sceneEndHold) : 0;

  if (index === 0) {
    return (mobile ? TUNING.mobileHomeHoldVh : TUNING.homeHoldVh) + exitVh;
  }

  const titleVh = cfg.title ? (mobile ? (cfg.title.mobileSliceVh ?? TUNING.mobileTitleSlice) : (cfg.title.sliceVh ?? TUNING.titleSlice)) : 0;
  const groupSum = cfg.groups.reduce((acc, g) => acc + (g.weight ?? 1), 0) * perGroup;
  const flowVh = cfg.hasFlow ? (mobile ? TUNING.mobileScheduleFlowVh : TUNING.scheduleFlowVh) : 0;
  return Math.round(titleVh + groupSum + flowVh + endHoldVh + exitVh);
}
