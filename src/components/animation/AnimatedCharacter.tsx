"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useSectionScroll } from "./ScrollController";
import { MascotArt } from "@/components/illustrations/MascotArt";
import { ArtImage } from "@/components/ui/ArtImage";
import { LottieAccent } from "./LottieAccent";
import type { MascotPose } from "@/data/mascotEyes";
import { cn } from "@/lib/utils";

/**
 * Scroll-driven character director (`AnimatedCharacter`).
 * Supports multi-pose transitions across scroll progress (`poses`), scrubbed spatial
 * movement (`xFrom`/`xTo`, `yFrom`/`yTo`, `rotateFrom`/`rotateTo`), cloud seat motion,
 * optional scroll-synced Lottie flourish, and full forward/backward scroll sync.
 */
export function AnimatedCharacter({
  poses,
  className,
  sizes = "200px",
  flip = false,
  lift = true,
  withLottie = false,
  xFrom = 0,
  xTo = 0,
  yFrom = 36,
  yTo = -28,
  rotateFrom = -6,
  rotateTo = 4,
}: {
  poses: MascotPose[];
  className?: string;
  sizes?: string;
  flip?: boolean;
  lift?: boolean;
  withLottie?: boolean;
  xFrom?: number;
  xTo?: number;
  yFrom?: number;
  yTo?: number;
  rotateFrom?: number;
  rotateTo?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activePoseIdx, setActivePoseIdx] = useState(0);

  useSectionScroll(rootRef, ({ root }) => {
    const section = root.closest("section") ?? root;
    const seat = root.querySelector(".ac-seat");
    const shadow = root.querySelector(".ac-shadow");
    const pop = root.querySelector(".ac-pop");
    const clouds = root.querySelectorAll(".ac-cloud");

    if (seat) gsap.set(seat, { yPercent: -42 });
    if (shadow) gsap.set(shadow, { xPercent: -50, yPercent: -62 });

    // Entrance + reversible exit
    const enter = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 90%",
        toggleActions: "play none none reverse",
      },
    });
    if (clouds.length) {
      enter.fromTo(
        clouds,
        { opacity: 0, scale: 0.55, y: 28 },
        { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: "power3.out" },
      );
    }
    if (pop) {
      enter.fromTo(
        pop,
        { y: 110, opacity: 0, rotate: flip ? 10 : -10, scale: 0.45 },
        { y: 0, opacity: 1, rotate: 0, scale: 1, duration: 0.95, ease: "back.out(1.6)" },
        0.18,
      );
    }

    // Continuous scrubbed flight + multi-pose transition synchronized forward & backward
    gsap.fromTo(
      root,
      { x: xFrom, y: yFrom, rotate: rotateFrom },
      {
        x: xTo,
        y: yTo,
        rotate: rotateTo,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "bottom 12%",
          scrub: 0.8,
        },
      },
    );

    if (poses.length > 1) {
      ScrollTrigger.create({
        trigger: section,
        start: "top 75%",
        end: "bottom 25%",
        onUpdate: (self) => {
          const next = Math.min(poses.length - 1, Math.floor(self.progress * poses.length));
          setActivePoseIdx((prev) => (prev === next ? prev : next));
        },
      });
    }
  });

  const safeIdx = Math.min(poses.length - 1, Math.max(0, activePoseIdx));

  return (
    <div ref={rootRef} aria-hidden="true" className={cn("pointer-events-none will-change-transform", className)}>
      <div className="mascot-idle relative" style={lift ? { marginTop: "-34%", marginBottom: "34%" } : undefined}>
        {withLottie && (
          <LottieAccent className="pointer-events-none absolute -inset-6 -z-10 opacity-75" />
        )}
        <div className="ac-cloud ac-seat absolute top-full" style={{ left: "-25%", width: "150%", translate: "0 -42%" }}>
          <ArtImage
            name="cloudSeat"
            sizes={sizes}
            className="w-full"
            style={{
              filter:
                "saturate(1.35) drop-shadow(0 0 10px rgba(249,185,0,0.35)) drop-shadow(0 10px 12px rgba(87,5,11,0.2))",
            }}
          />
          <div className="ac-smoke pointer-events-none absolute inset-x-[-20%] inset-y-[-10%] overflow-visible" aria-hidden="true">
            {[
              { left: "14%", top: "38%", size: "34%", dx: -68, dy: -18, s: 1.45, r: -22 },
              { left: "26%", top: "46%", size: "30%", dx: -44, dy: -28, s: 1.3, r: -14 },
              { left: "38%", top: "52%", size: "28%", dx: -18, dy: -14, s: 1.25, r: -8 },
              { left: "50%", top: "54%", size: "30%", dx: 0, dy: -16, s: 1.3, r: 0 },
              { left: "62%", top: "52%", size: "28%", dx: 18, dy: -14, s: 1.25, r: 8 },
              { left: "74%", top: "46%", size: "30%", dx: 44, dy: -28, s: 1.3, r: 14 },
              { left: "86%", top: "38%", size: "34%", dx: 68, dy: -18, s: 1.45, r: 22 },
            ].map((p, idx) => (
              <span
                key={idx}
                data-dx={p.dx}
                data-dy={p.dy}
                data-s={p.s}
                data-r={p.r}
                className="ac-smoke-puff absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-[2px]"
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  background:
                    "radial-gradient(circle at 42% 38%, rgba(255,252,240,0.95) 0%, rgba(248,225,180,0.78) 52%, rgba(213,139,19,0.22) 82%, transparent 100%)",
                }}
              />
            ))}
          </div>
        </div>
        <div
          className="ac-cloud ac-shadow absolute left-1/2 top-full rounded-[50%]"
          style={{
            width: "62%",
            aspectRatio: "5 / 1",
            translate: "-50% -62%",
            background: "radial-gradient(closest-side, rgba(120,70,20,0.35), transparent)",
          }}
        />
        <div className="ac-pop relative origin-bottom">
          {poses.map((pose, idx) => (
            <div
              key={pose}
              className={cn(
                "transition-all duration-500 ease-out",
                idx === safeIdx ? "relative opacity-100 scale-100" : "pointer-events-none absolute inset-0 opacity-0 scale-95",
              )}
            >
              <MascotArt
                pose={pose}
                sizes={sizes}
                flip={flip}
                className="w-full"
                imgClassName="drop-shadow-[0_14px_16px_rgba(87,5,11,0.28)]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
