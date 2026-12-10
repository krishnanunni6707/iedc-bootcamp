"use client";

import { useRef } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useSectionScroll } from "@/components/animation/ScrollController";
import { useSceneState } from "@/hooks/useSceneState";
import { navLinks } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { contact, eventInfo, venue } from "@/data/event";
import { Logo } from "@/components/ui/Logo";
import { TitleLogo } from "@/components/ui/TitleLogo";
import { OrnamentalDivider } from "@/components/ui/OrnamentalDivider";
import { socialIcon } from "@/components/ui/BrandIcons";
import Image from "next/image";
import { artwork } from "@/data/artwork";
import { Mandala } from "@/components/illustrations/Ornaments";

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { stageEnabled } = useSceneState();

  useSectionScroll(root, ({ root: el }) => {
    // the fort rises out of the parchment as the footer scrolls in
    gsap.fromTo(".footer-skyline", { yPercent: 18 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 50%", scrub: true } });
    gsap.from(".footer-col", { opacity: 0, y: 36, stagger: 0.09, duration: 0.8, scrollTrigger: { trigger: el, start: "top 86%", toggleActions: "play none none reverse" } });
    gsap.from(".footer-title", { opacity: 0, scale: 0.88, filter: "blur(4px)", duration: 1.0, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" } });
  });

  return (
    <footer
      id="footer"
      ref={root}
      className={cn(
        "relative isolate overflow-hidden text-cream",
        stageEnabled && "flex h-full flex-col justify-end bg-parchment/30 pt-[var(--nav-h)]",
      )}
    >
      {/* painted fort panorama rising out of the parchment; its border band leads into the maroon footer */}
      <div aria-hidden="true" className="relative -mb-px h-[clamp(96px,11vw,210px)] shrink-0 overflow-hidden">
        <div className="footer-skyline absolute inset-0">
          <Image
            src={artwork.panorama.src}
            alt=""
            fill
            sizes="100vw"
            draggable={false}
            className="select-none object-cover object-bottom"
          />
        </div>
      </div>
      <div className={cn("bg-maroon-silk relative pt-6", stageEnabled ? "pb-6" : "pb-10")}>
        <Mandala className="pointer-events-none absolute -right-40 top-10 -z-10 h-[520px] w-[520px] opacity-15" color="#F9B900" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="footer-title text-center">
            <TitleLogo className={cn("mx-auto drop-shadow-[0_14px_20px_rgba(0,0,0,0.35)]", stageEnabled ? "w-[min(65vw,320px)]" : "w-[min(80vw,420px)]")} />
            <p className="mt-2 font-accent text-xs font-bold tracking-[0.45em] text-gold/90">{eventInfo.tagline.join(" • ").toUpperCase()}</p>
            <OrnamentalDivider className="mx-auto mt-3" light />
          </div>

          <div className={cn("grid lg:grid-cols-4", stageEnabled ? "mt-5 grid-cols-2 gap-5 sm:gap-6" : "mt-14 gap-10 sm:grid-cols-2")}>
            <div className="footer-col">
              <Logo light className="h-12" />
              <p className="mt-4 text-sm leading-relaxed text-cream/75">
                Innovation and Entrepreneurship Development Centre, {eventInfo.institution}.
              </p>
            </div>
            <nav className="footer-col" aria-label="Footer">
              <h2 className="font-accent text-xs font-bold tracking-[0.3em] text-gold uppercase">Quick Links</h2>
              <ul className="mt-4 space-y-2.5">
                {[...navLinks, { label: "Register", href: "#register" }, { label: "Venue", href: "#venue" }].map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-cream/80 transition hover:text-gold">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="footer-col">
              <h2 className="font-accent text-xs font-bold tracking-[0.3em] text-gold uppercase">Contact</h2>
              <ul className="mt-4 space-y-3 text-sm text-cream/80">
                <li className="flex gap-2.5">
                  <Mail size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`mailto:${contact.email}`} className="hover:text-gold">{contact.email}</a>
                </li>
                <li className="flex gap-2.5">
                  <Phone size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-gold">{contact.phone}</a>
                </li>
                <li className="flex gap-2.5">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  {venue.address}
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h2 className="font-accent text-xs font-bold tracking-[0.3em] text-gold uppercase">Follow</h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {contact.socials.map((s) => {
                  const Icon = socialIcon[s.label];
                  return (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="grid h-11 w-11 place-items-center rounded-full border-2 border-gold/50 text-gold transition hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-maroon"
                      >
                        {Icon && <Icon width={18} height={18} />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="footer-bottom mt-14 flex flex-col items-center justify-between gap-3 border-t border-gold/25 pt-6 text-xs text-cream/60 sm:flex-row">
            <p>© {eventInfo.organiser}. All rights reserved.</p>
            <p className="font-accent tracking-[0.2em]">CRAFTED WITH ROYAL CARE</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
