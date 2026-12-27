"use client";

import { useRef } from "react";
import { Globe, Mail, Phone } from "lucide-react";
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
    { label: "Website", value: contact.website.replace("https://", ""), href: contact.website, Icon: Globe },
  ];

  return (
    <section
      id="contact"
      ref={root}
      aria-labelledby="contact-title"
      className={cn(
        "bg-parchment relative overflow-x-clip",
        stageEnabled ? "flex h-full flex-col justify-center-safe pb-6 pt-[var(--nav-h)]" : "pb-32 pt-8 sm:pb-40",
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 opacity-55 [mask-image:linear-gradient(to_top,#000_62%,transparent)]">
          <ArtImage name="cloudHorizon" sizes="100vw" className="mx-auto w-[min(100vw,1560px)]" />
        </div>
        <div data-scene-side={stageEnabled ? "left" : undefined} className="contact-camel absolute bottom-[3%] left-20 hidden w-[min(16vw,18svh,220px)] opacity-85 lg:block">
          <ArtImage name="royalCamel" sizes="220px" className="w-full -scale-x-100 drop-shadow-[0_16px_22px_rgba(87,5,11,0.24)]" />
        </div>
        <div data-scene-side={stageEnabled ? "right" : undefined} className="contact-elephant absolute bottom-[3%] right-20 hidden w-[min(16vw,18svh,220px)] opacity-85 lg:block">
          <ArtImage name="elephantWalking" sizes="220px" className="w-full -scale-x-100 drop-shadow-[0_16px_22px_rgba(87,5,11,0.24)]" />
        </div>
      </div>
      <div data-flow-track={stageEnabled ? "contact" : undefined} className="relative mx-auto w-full max-w-6xl px-5 sm:px-8 [perspective:1000px]">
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
              className="absolute bottom-3 right-0 z-20 hidden w-[min(6rem,14svh)] lg:block xl:w-[min(7rem,14svh)]"
            />
          </div>
          <SectionHeading
            id="contact-title"
            eyebrow="Contact"
            title="Send a Royal Message"
            titleInBeat={stageEnabled}
            className={cn("z-10", stageEnabled && "[&_.sh-title]:max-md:text-[1.7rem] [&_.sh-eyebrow]:max-md:mb-1 [&_.sh-divider]:max-md:mt-1.5 [&_.sh-divider]:max-md:h-6")}
          />
        </div>
        <div className={cn("relative z-10 grid gap-3 sm:gap-4 md:grid-cols-2", stageEnabled ? "mt-4 sm:mt-6" : "mt-12 gap-5")}>
          {cards.map(({ label, value, href, Icon }) => (
            <a
              key={label}
              href={href}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="contact-card contact-primary group flex items-center gap-3.5 rounded-2xl border-2 border-gold-deep/60 bg-cream p-4 shadow-[0_18px_40px_-30px_rgba(87,5,11,.8)] transition hover:-translate-y-1 hover:border-gold-deep sm:gap-5 sm:rounded-3xl sm:p-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-maroon text-gold shadow-[inset_0_0_0_2px_#F9B900] transition-transform duration-500 group-hover:rotate-12 sm:h-14 sm:w-14 sm:rounded-2xl">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-accent text-xs font-bold tracking-[0.22em] text-terracotta uppercase sm:text-xs sm:tracking-[0.25em]">{label}</span>
                <span className="mt-0.5 block break-all font-heading text-base text-maroon sm:mt-1 sm:break-normal sm:text-xl">{value}</span>
              </span>
            </a>
          ))}
          {contact.coordinators.map((c) => (
            <div key={c.role} className="contact-card contact-primary rounded-2xl border-2 border-gold-deep/60 bg-cream px-4 py-3 sm:rounded-3xl sm:px-5">
              <h3 className="font-accent text-xs font-bold tracking-[0.14em] text-terracotta uppercase">{c.role}</h3>
              <ul>
                {c.people.map((p) => (
                  <li key={p.name}>
                    <a href={`tel:+91${p.phone}`} className="flex min-h-11 items-center justify-between gap-3 text-maroon hover:underline">
                      <span className="font-heading text-base sm:text-lg">{p.name}</span>
                      <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium tabular-nums sm:text-base">
                        <Phone size={14} aria-hidden="true" />
                        {p.phone}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-4">
          {contact.socials.map((s) => {
            const Icon = socialIcon[s.label];
            return (
              <li key={s.label} className="contact-card contact-social">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col items-center gap-1.5 rounded-2xl border-2 border-gold-deep/40 bg-cream/70 px-3 py-3 text-center transition hover:-translate-y-1 hover:border-maroon hover:bg-maroon sm:rounded-3xl sm:px-4 sm:py-4"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-gold-deep text-maroon transition group-hover:border-gold group-hover:text-gold sm:h-12 sm:w-12">
                    {Icon && <Icon />}
                  </span>
                  <span className="font-heading text-base text-maroon transition group-hover:text-cream sm:text-lg">{s.label}</span>
                  <span className="text-sm text-ink-soft transition group-hover:text-cream/75">{s.handle}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
