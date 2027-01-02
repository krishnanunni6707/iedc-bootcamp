"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { ScrollScene } from "@/components/animation/ScrollScene";
import { cn } from "@/lib/utils";
import { ParallaxBackground } from "@/components/animation/ParallaxBackground";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";
import { experiences } from "@/data/about";
import { iconMap } from "@/lib/icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { ArtImage } from "@/components/ui/ArtImage";

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
  });

  return (
    <section
      id="events"
      ref={root}
      aria-labelledby="exp-title"
      className={cn(
        "bg-parchment relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center-safe pb-6 pt-[var(--nav-h)]" : "py-24 sm:py-32",
      )}
    >
      {/* Golden sunrise cloud horizon (`cloud.png`) & palace gate component placed naturally (not stretched full width) */}
      <div aria-hidden="true" className="exp-backdrop pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        <div className="absolute inset-x-0 bottom-[2%] opacity-75 [mask-image:linear-gradient(to_top,#000_72%,transparent)]">
          <ArtImage name="cloudHorizon" sizes="100vw" className="mx-auto w-[min(100vw,1560px)]" />
        </div>
        <div className="absolute inset-x-0 bottom-[4%] flex justify-center opacity-50 [mask-image:radial-gradient(ellipse_85%_80%_at_50%_60%,#000_58%,transparent_98%)]">
          <div className="w-[min(92vw,1080px)]">
            <ArtImage name="palaceGateWing" sizes="(min-width: 1024px) 1080px, 92vw" className="w-full" />
          </div>
        </div>
      </div>

      <ParallaxBackground
        yFrom={40}
        yTo={-130}
        rotateFrom={0}
        rotateTo={-10}
        className="exp-marigold pointer-events-none absolute -left-8 top-8 z-0 w-20 opacity-85 sm:-left-12 sm:top-16 sm:w-28 lg:w-52"
      >
        <div data-scene-side={stageEnabled ? "left" : undefined}>
          <ArtImage name="marigolds" sizes="220px" className="w-full" />
        </div>
      </ParallaxBackground>

      <ParallaxBackground
        yFrom={30}
        yTo={-100}
        rotateFrom={0}
        rotateTo={8}
        className="pointer-events-none absolute -right-7 bottom-6 z-0 w-24 opacity-85 sm:-right-12 sm:bottom-14 sm:w-44 lg:w-56"
      >
        <div className="exp-vine" data-scene-side={stageEnabled ? "right" : undefined}>
          <ArtImage name="lotusVine" sizes="220px" className="w-full" />
        </div>
      </ParallaxBackground>

      {/* Pinned desktop storytelling showcase for the Four Pillars */}
      <div data-flow-track={stageEnabled ? "events" : undefined} className="w-full">
      <ScrollScene
        pinDesktop={!stageEnabled}
        pinDistance="+=80%"
        scrub={0.85}
        start="top 32px"
        className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", stageEnabled ? "py-2" : "pb-4 pt-6")}
        onTimeline={(tl, { isDesktop, root: sceneRoot }) => {
          const cards = sceneRoot.querySelectorAll(".exp-card");
          const cells = sceneRoot.querySelectorAll(".exp-cell");
          if (isDesktop) {
            tl.fromTo(
              cards,
              { opacity: 0, y: 90, scale: 0.88, rotateX: -14, filter: "blur(5px)" },
              { opacity: 1, y: 0, scale: 1, rotateX: 0, filter: "blur(0px)", stagger: 0.22, duration: 0.65 },
              0.22,
            ).to(
              cells,
              { y: (i: number) => (i % 2 ? -18 : 6), duration: 0.3 },
              0.85,
            );
          } else {
            tl.fromTo(
              cards,
              { opacity: 0, y: 50, scale: 0.94 },
              { opacity: 1, y: 0, scale: 1, stagger: 0.14, duration: 0.8 },
              0.18,
            );
          }
        }}
      >
        <div className="relative">
          <div className="relative">
          <div data-scene-side={stageEnabled ? "right" : undefined}>
            <AnimatedCharacter
              poses={["mascotPresenting", "mascotThumbsUp", "mascotBuilder"]}
              withLottie
              lift={!stageEnabled}
              xFrom={24}
              xTo={-18}
              yFrom={20}
              yTo={-16}
              className="absolute bottom-5 right-0 z-20 hidden xl:block xl:right-2 xl:w-[min(8.5rem,14svh)]"
            />
          </div>
          <SectionHeading
            id="exp-title"
            eyebrow="What You'll Experience"
            title="Events of the Night"
            titleInBeat={stageEnabled}
            subtitle="From exciting challenges and inspiring talks to music and a campfire under the stars, one night holds it all."
            className={
              stageEnabled
                ? "[&_.sh-title]:max-md:text-[1.7rem] [&_.sh-title]:lg:text-[clamp(2rem,4vw,3.4rem)] [&_.sh-sub]:mt-3 [&_.sh-sub]:max-md:mt-1.5 [&_.sh-sub]:max-md:text-sm [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-7"
                : undefined
            }
          />
          </div>
          <div
            className={cn(
              "exp-grid relative z-10 grid",
              stageEnabled
                ? "mt-8 gap-5 md:grid-cols-2 xl:grid-cols-5 xl:gap-4 xl:[&_.exp-card>div]:px-4 xl:[&_.exp-card_h3]:text-xl max-md:mt-3.5 max-md:grid-cols-2 max-md:gap-2 [&_.exp-card>div]:max-md:px-2.5 [&_.exp-card>div]:max-md:pb-3.5 [&_.exp-card>div]:max-md:pt-4 [&_.exp-card_h3]:max-md:text-[0.95rem] [&_.exp-card_p]:max-md:mt-1 [&_.exp-card_p]:max-md:text-sm [&_.exp-card_p]:max-md:leading-snug [&_.exp-card_span.grid]:max-md:mb-2 [&_.exp-card_span.grid]:max-md:h-10 [&_.exp-card_span.grid]:max-md:w-10"
                : "mt-16 gap-7 sm:grid-cols-2 xl:grid-cols-5 xl:gap-4 xl:[&_.exp-card>div]:px-4 xl:[&_.exp-card_h3]:text-xl",
            )}
          >
            {experiences.map((e, i) => (
              <div
                key={e.title}
                className={cn(
                  "exp-cell",
                  // Without the stage, phones show one column, where a half-width last card looks odd
                  stageEnabled
                    ? "max-xl:last:odd:col-span-full max-xl:last:odd:mx-auto max-xl:last:odd:w-1/2"
                    : "sm:max-xl:last:odd:col-span-full sm:max-xl:last:odd:mx-auto sm:max-xl:last:odd:w-1/2",
                )}
              >
                <FeatureCard title={e.title} description={e.description} Icon={iconMap[e.icon]} index={i} />
              </div>
            ))}
          </div>
        </div>
      </ScrollScene>
      </div>
    </section>
  );
}
