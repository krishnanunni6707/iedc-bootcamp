"use client";

import { useEffect, useRef, useState } from "react";
import { Coffee, Compass, Map, Mic, Music, Sparkles, Trophy, Users } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { SCENES } from "@/data/scenes";
import { getSceneFrame, subscribeSceneFrame } from "@/lib/sceneState";
import { eventInfo } from "@/data/event";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { OrbitTimeline, type OrbitTimelineYear } from "@/components/ui/orbit-timeline";

const SCHEDULE_ORBITS: OrbitTimelineYear[] = [
  {
    year: "Arrival",
    events: [
      {
        date: "5:00 – 6:00 PM",
        icon: <Compass />,
        title: "Participant Entry & Onboarding",
        description: "Check in at the royal gate and complete onboarding through the camp app or link.",
      },
      {
        date: "6:15 – 7:15 PM",
        icon: <Users />,
        title: "Icebreakers & Team Challenges",
        description: "Games and team challenges to get to know your batch, with evening refreshments.",
      },
    ],
  },
  {
    year: "Evening",
    events: [
      {
        date: "7:15 – 9:15 PM",
        icon: <Mic />,
        title: "Interactive Talk Session & Dinner",
        description: "An interactive talk with Brahmanayakar Sir, followed by dinner.",
      },
      {
        date: "10:15 PM – 12:15 AM",
        icon: <Sparkles />,
        title: "Innovation & Idea Pitching",
        description: "Shape an idea with your team and pitch it to the room.",
      },
    ],
  },
  {
    year: "Midnight",
    events: [
      {
        date: "12:15 – 1:30 AM",
        icon: <Music />,
        title: "Musical Night & Campfire",
        description: "Music, laughter and bonding around the campfire, under the stars.",
      },
      {
        date: "1:30 – 3:30 AM",
        icon: <Map />,
        title: "Midnight Treasure Hunt",
        description: "Team challenge: crack riddles and race across campus clues.",
      },
    ],
  },
  {
    year: "Dawn",
    events: [
      {
        date: "4:30 – 7:00 AM",
        icon: <Trophy />,
        title: "Entrepreneurship Prize Pool Game",
        description: "Team challenge: play your strategy at dawn and compete for the prize pool.",
      },
      {
        date: "Morning",
        icon: <Coffee />,
        title: "Royal Breakfast",
        description: "Gather together after the overnight journey for a refreshing morning breakfast.",
      },
    ],
  },
];

export function Schedule() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();
  const [replayKey, setReplayKey] = useState(0);
  const wasSettledRef = useRef(false);

  // Trigger the orbit outward bloom once `#schedule` has settled on stage (not before the title finishes)
  useEffect(() => {
    const scheduleIdx = SCENES.findIndex((s) => s.id === "schedule");
    const sync = () => {
      const f = getSceneFrame();
      const settled = f.activeIndex === scheduleIdx && f.sceneSettled;
      if (settled && !wasSettledRef.current) {
        wasSettledRef.current = true;
        setReplayKey((k) => k + 1);
      } else if (f.activeIndex !== scheduleIdx) {
        wasSettledRef.current = false;
      }
    };
    sync();
    return subscribeSceneFrame(sync);
  }, []);

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3")
      .from(".schedule-orbit-stage", { opacity: 0, scale: 0.94, y: 24, duration: 0.9, ease: "power3.out" }, "-=0.35");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
  });

  return (
    <section
      id="schedule"
      ref={root}
      aria-labelledby="schedule-title"
      className={cn(
        "bg-cream-paper relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col overflow-hidden pb-4 pt-[var(--nav-h)] sm:pb-6" : "pb-24 pt-24 sm:pt-32",
      )}
    >
      <div aria-hidden="true" className="pattern-jaali pointer-events-none absolute inset-0 opacity-25" />

      {/* Left Title + Programme | Right/Center Click-to-Explore Royal Orbit Timeline */}
      <div
        data-flow-track={stageEnabled ? "schedule" : undefined}
        className={cn(
          "relative z-10 mx-auto grid w-full max-w-7xl items-center gap-3 px-5 sm:gap-6 sm:px-8 lg:grid-cols-[minmax(320px,400px)_1fr] lg:gap-8",
          stageEnabled && "shrink-0 grow content-center",
        )}
      >
        {/* Left: heading + the full programme at a glance */}
        <div className="relative z-20 flex flex-col items-center text-center lg:items-start lg:text-left">
          <SectionHeading
            id="schedule-title"
            eyebrow="Event Schedule"
            title="The Royal Itinerary"
            titleInBeat={stageEnabled}
            align="left"
            className={cn(
              "z-10 max-lg:text-center [&_.sh-divider]:max-lg:mx-auto [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6 [&_.sh-title]:max-md:text-[1.7rem]",
              stageEnabled && "[&_.sh-title]:lg:text-[clamp(1.95rem,3vw,2.9rem)]",
            )}
          />
          <p className="sh-sub mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
            {eventInfo.dateLabel}, from evening entry to breakfast.
          </p>
          <ol className="schedule-list mt-3 w-full max-w-md divide-y divide-gold-deep/30 text-left">
            {SCHEDULE_ORBITS.flatMap((o) => o.events).map((e) => (
              <li key={e.title} className="py-2 lg:py-[min(0.55rem,1svh)]">
                <p className="text-sm font-semibold text-terracotta">{e.date}</p>
                <p className="text-base leading-snug font-medium text-burgundy">{e.title}</p>
                {/* Phones have no orbit to open for details */}
                <p className="mt-0.5 text-sm leading-snug text-ink-soft md:hidden">{e.description}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Center/Main: Self-Orbiting Royal Timeline (descriptions open strictly on click) */}
        <div
          className={cn(
            "schedule-orbit-stage relative hidden w-full md:block",
            stageEnabled ? "h-[min(64svh,560px)] min-h-[360px] lg:h-[min(78svh,700px)]" : "h-[580px]",
          )}
        >
          <OrbitTimeline
            data={SCHEDULE_ORBITS}
            theme="royal"
            direction="alternate"
            speed={0.85}
            replayKey={replayKey}
            style={{ position: "absolute", inset: 0, minHeight: 0 }}
          />
        </div>
      </div>
    </section>
  );
}
