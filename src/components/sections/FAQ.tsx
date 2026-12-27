"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { ArtImage } from "@/components/ui/ArtImage";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { faqs } from "@/data/faq";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LampBracket } from "@/components/illustrations/LampBracket";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";
import { ParallaxBackground } from "@/components/animation/ParallaxBackground";

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li className={cn("faq-item rounded-2xl border-2 transition-colors duration-300", open ? "border-gold-deep bg-cream shadow-[0_18px_40px_-28px_rgba(87,5,11,.8)]" : "border-gold-deep/40 bg-cream/60 hover:border-gold-deep/80")}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-btn`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left sm:gap-4 sm:px-6 sm:py-5"
        >
          <span className="font-heading text-base leading-snug text-maroon sm:text-xl">{q}</span>
          <motion.span
            animate={{ rotate: open ? 135 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition-colors sm:h-9 sm:w-9", open ? "border-maroon bg-maroon text-gold" : "border-gold-deep/60 text-maroon")}
            aria-hidden="true"
          >
            <Plus size={16} />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-4 text-xs leading-relaxed text-ink-soft sm:px-6 sm:pb-6 sm:text-base">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function FAQ() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".sh-sub", { opacity: 0, y: 20, duration: 0.7 }, "-=0.3");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
    gsap.from(".faq-item", { opacity: 0, x: 46, filter: "blur(4px)", stagger: 0.06, duration: 0.75, delay: 0.22, scrollTrigger: { trigger: ".faq-list", start: "top 86%", toggleActions: "play none none reverse" } });
    gsap.to(".faq-mandala", { rotate: 60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
  });

  return (
    <section
      id="faq"
      ref={root}
      aria-labelledby="faq-title"
      className={cn(
        "bg-parchment relative overflow-clip",
        stageEnabled ? "h-full overflow-hidden pt-[calc(var(--nav-h)+12px)] pb-6" : "py-24 sm:py-32",
      )}
    >
      <ParallaxBackground yFrom={24} yTo={-75} desktopOnly className="pointer-events-none absolute -bottom-10 -right-24 hidden w-44 rotate-6 opacity-75 2xl:-right-16 2xl:block 2xl:w-52">
        <div data-scene-side={stageEnabled ? "right" : undefined}>
          <ArtImage name="lotusSpray" sizes="220px" className="w-full" />
        </div>
      </ParallaxBackground>
      <div
        data-flow-track={stageEnabled ? "faq" : undefined}
        className="relative z-10 mx-auto grid max-w-7xl gap-5 px-5 sm:gap-8 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14"
      >
        <div data-scene-side={stageEnabled ? "left" : undefined} className={cn(!stageEnabled && "lg:sticky lg:top-12 lg:self-start")}>
          <SectionHeading
            id="faq-title"
            eyebrow="FAQ"
            title="Questions from the Court"
            titleInBeat={stageEnabled}
            subtitle="Everything you need to know before you arrive. Still curious? Reach out to us through the contact details below."
            align="left"
            className="[&_.sh-title]:max-md:text-[1.7rem] [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6 [&_.sh-sub]:max-md:mt-2 [&_.sh-sub]:max-md:text-xs"
          />
          <div className="mt-6 hidden items-end gap-4 lg:flex">
            <LampBracket className="shrink-0" />
            <AnimatedCharacter
              poses={["mascotReading", "mascotPointing"]}
              lift={false}
              yFrom={16}
              yTo={-18}
              className="w-40 xl:w-48"
            />
          </div>
        </div>
        <ul data-scene-side={stageEnabled ? "right" : undefined} className="faq-list space-y-2.5 pb-16 sm:space-y-3 sm:pb-10">
          {faqs.map((f, i) => (
            <FaqItem key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
