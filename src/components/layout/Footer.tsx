"use client";

import { useRef } from "react";
import { Globe, Mail, MapPin } from "lucide-react";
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
        stageEnabled && "h-full overflow-hidden bg-parchment/30 pt-[var(--nav-h)]",
      )}
    >
      <div
        data-flow-track={stageEnabled ? "footer" : undefined}
        className={cn(stageEnabled && "flex min-h-full flex-col justify-end")}
      >
      {/* painted fort panorama rising out of the parchment; its border band leads into the maroon footer.
          12.5vw is the artwork's own 8:1 shape, so the domes are never cropped */}
      <div aria-hidden="true" className="relative -mb-px h-[max(56px,12.5vw)] shrink-0 overflow-hidden">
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
      <div className={cn("bg-maroon-silk relative overflow-hidden pt-4 sm:pt-6", stageEnabled ? "pb-14 sm:pb-6" : "pb-10")}>
        <Mandala className="pointer-events-none absolute -right-40 top-10 -z-10 h-[520px] w-[520px] opacity-15" color="#F9B900" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="footer-title text-center">
            <TitleLogo className={cn("footer-logo mx-auto drop-shadow-[0_14px_20px_rgba(0,0,0,0.35)]", stageEnabled ? "w-[min(44vw,175px)] sm:w-[min(48vw,230px)]" : "w-[min(72vw,340px)]")} />
            <p className="mt-1.5 font-accent text-xs font-bold tracking-[0.35em] text-gold/90 sm:mt-2 sm:text-xs sm:tracking-[0.45em]">{eventInfo.tagline.join(" • ").toUpperCase()}</p>
            <OrnamentalDivider className="mx-auto mt-1.5 h-6 sm:mt-3 sm:h-9" light />
          </div>

          <div className={cn("grid lg:grid-cols-4", stageEnabled ? "mt-4 grid-cols-2 gap-4 sm:mt-5 sm:gap-6" : "mt-14 gap-10 sm:grid-cols-2")}>
            <div className="footer-col max-sm:col-span-2">
              <Logo light className="h-11 sm:h-14" />
              <p className="mt-2.5 text-sm leading-relaxed text-cream/75 sm:mt-4 sm:text-sm">
                Innovation and Entrepreneurship Development Centre, {eventInfo.institution}.
              </p>
            </div>
            <nav className="footer-col max-sm:col-span-2" aria-label="Footer">
              <h2 className="font-accent text-xs font-bold tracking-[0.26em] text-gold uppercase sm:text-xs sm:tracking-[0.3em]">Quick Links</h2>
              <ul className="mt-1 text-sm sm:mt-4 sm:space-y-2.5 sm:text-base max-sm:columns-2 lg:columns-2">
                {[...navLinks, { label: "Register", href: "#register" }, { label: "Gallery", href: "#gallery" }, { label: "Venue", href: "#venue" }].map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-cream/80 transition hover:text-gold max-sm:flex max-sm:min-h-11 max-sm:items-center">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="footer-col">
              <h2 className="font-accent text-xs font-bold tracking-[0.26em] text-gold uppercase sm:text-xs sm:tracking-[0.3em]">Contact</h2>
              <ul className="mt-2.5 space-y-2 text-sm text-cream/80 sm:mt-4 sm:space-y-3 sm:text-sm">
                <li className="flex min-w-0 gap-2 sm:gap-2.5">
                  <Mail size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-gold sm:break-normal">{contact.email}</a>
                </li>
                <li className="flex min-w-0 gap-2 sm:gap-2.5">
                  <Globe size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <a href={contact.website} target="_blank" rel="noopener noreferrer" className="break-all hover:text-gold sm:break-normal">{contact.website.replace("https://", "")}</a>
                </li>
                <li className="flex gap-2 sm:gap-2.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                  <span>{venue.address}</span>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h2 className="font-accent text-xs font-bold tracking-[0.26em] text-gold uppercase sm:text-xs sm:tracking-[0.3em]">Follow</h2>
              <ul className="mt-2.5 flex flex-wrap gap-2 sm:mt-4 sm:gap-3">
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
                        {Icon && <Icon width={16} height={16} />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="footer-bottom mt-6 flex sm:pr-14 flex-col items-center justify-between gap-2 border-t border-gold/25 pt-4 text-xs text-cream/80 sm:mt-14 sm:flex-row sm:gap-3 sm:pt-6 sm:text-xs">
            <p>© {eventInfo.organiser}. All rights reserved.</p>
            <p className="font-accent tracking-[0.2em]">CRAFTED WITH ROYAL CARE</p>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
