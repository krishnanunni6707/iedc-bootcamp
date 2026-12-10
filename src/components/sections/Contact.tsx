"use client";

import { useRef } from "react";
import { Mail, Phone } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { drawStrokes } from "@/lib/animations";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { contact } from "@/data/event";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { socialIcon } from "@/components/ui/BrandIcons";
import { ArtImage } from "@/components/ui/ArtImage";
import { AnimatedCharacter } from "@/components/animation/AnimatedCharacter";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" } });
    tl.from(".sh-eyebrow", { opacity: 0, y: 20, duration: 0.6 })
      .from(".contact-card", { opacity: 0, y: 36, rotateX: -16, filter: "blur(4px)", stagger: 0.08, duration: 0.8, delay: 0.2 }, "-=0.2");
    drawStrokes(el.querySelector(".sh-divider")!, el, "top 92%");
  });

  const cards = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, Icon: Mail },
    { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, Icon: Phone },
  ];

  return (
    <section
      id="contact"
      ref={root}
      aria-labelledby="contact-title"
      className={cn(
        "bg-parchment relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center pb-6 pt-[var(--nav-h)]" : "pb-32 pt-8 sm:pb-40",
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 opacity-55 [mask-image:linear-gradient(to_top,#000_62%,transparent)]">
          <ArtImage name="cloudHorizon" sizes="100vw" className="mx-auto w-[min(100vw,1560px)]" />
        </div>
        <div data-scene-side={stageEnabled ? "left" : undefined} className="contact-camel absolute bottom-[3%] left-[2%] hidden w-[min(16vw,220px)] opacity-85 lg:block">
          <ArtImage name="royalCamel" sizes="220px" className="w-full -scale-x-100 drop-shadow-[0_16px_22px_rgba(87,5,11,0.24)]" />
        </div>
        <div data-scene-side={stageEnabled ? "right" : undefined} className="contact-elephant absolute bottom-[3%] right-[2%] hidden w-[min(16vw,220px)] opacity-85 lg:block">
          <ArtImage name="elephantWalking" sizes="220px" className="w-full -scale-x-100 drop-shadow-[0_16px_22px_rgba(87,5,11,0.24)]" />
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8 [perspective:1000px]">
        <div className={cn("relative", !stageEnabled && "isolate z-30 pb-10 pt-3 lg:sticky lg:top-0")}>
          {!stageEnabled && (
            <div
              aria-hidden="true"
              className="bg-parchment pointer-events-none absolute -inset-x-6 -top-4 bottom-0 z-0"
              style={{
                backgroundColor: "#f8e5bf",
                WebkitMaskImage: "linear-gradient(to bottom, #000 calc(100% - 28px), transparent)",
                maskImage: "linear-gradient(to bottom, #000 calc(100% - 28px), transparent)",
              }}
            />
          )}
          <div data-scene-side={stageEnabled ? "right" : undefined}>
            <AnimatedCharacter
              poses={["mascotWaving", "mascotThumbsUp"]}
              lift={false}
              withLottie
              xFrom={14}
              xTo={-8}
              yFrom={10}
              yTo={-8}
              className="absolute right-0 top-2 z-10 hidden w-24 lg:block xl:-right-4 xl:w-28"
            />
          </div>
          <SectionHeading id="contact-title" eyebrow="Contact" title="Send a Royal Message" className="z-10" />
        </div>
        <div className={cn("relative z-10 grid gap-4 md:grid-cols-2", stageEnabled ? "mt-6" : "mt-12 gap-5")}>
          {cards.map(({ label, value, href, Icon }) => (
            <a
              key={label}
              href={href}
              className="contact-card contact-primary group flex items-center gap-5 rounded-3xl border-2 border-gold-deep/60 bg-cream p-6 shadow-[0_18px_40px_-30px_rgba(87,5,11,.8)] transition hover:-translate-y-1 hover:border-gold-deep"
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-maroon text-gold shadow-[inset_0_0_0_2px_#F9B900] transition-transform duration-500 group-hover:rotate-12">
                <Icon size={24} aria-hidden="true" />
              </span>
              <span>
                <span className="block font-accent text-xs font-bold tracking-[0.25em] text-terracotta uppercase">{label}</span>
                <span className="mt-1 block font-heading text-xl text-maroon sm:text-2xl">{value}</span>
              </span>
            </a>
          ))}
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {contact.socials.map((s) => {
            const Icon = socialIcon[s.label];
            return (
              <li key={s.label} className="contact-card contact-social">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col items-center gap-3 rounded-3xl border-2 border-gold-deep/40 bg-cream/70 px-4 py-6 text-center transition hover:-translate-y-1 hover:border-maroon hover:bg-maroon"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-gold-deep text-maroon transition group-hover:border-gold group-hover:text-gold">
                    {Icon && <Icon />}
                  </span>
                  <span className="font-heading text-lg text-maroon transition group-hover:text-cream">{s.label}</span>
                  <span className="text-xs text-ink-soft transition group-hover:text-cream/75">{s.handle}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
