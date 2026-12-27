"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setIntroPhase } from "@/lib/introState";
import { lockScroll } from "@/lib/scroll";
import {
  areAudioAssetsReady,
  crossfadeTunnelToWind,
  initSoundUnlock,
  playTunnelSound,
  preloadAllAudio,
  stopTunnelSound,
  subscribeAudioReady,
  unlockAudioNow,
} from "@/lib/sound";
import { inkReveal } from "@/lib/animations";
import { INTRO_SESSION_KEY } from "@/lib/constants";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { Mandala } from "@/components/illustrations/Ornaments";
import { IntroTitle } from "./IntroTitle";
import { titleArt } from "@/data/title";
import { bindPortalEls, createPortalEls, DEPTH, PortalSvg, renderPortal } from "./PortalTransition";
import { layerTransform, P, smoothstep, viewport, type Camera, type OGeometry, type Viewport } from "./CameraScene";

/**
 * Cinematic intro:
 *   1. parchment + IEDC BOOTCAMP letters assemble
 *   2. the camera pans onto the first O of BOOTCAMP and pushes in
 *   3. it flies through the hollow of the O — a golden tunnel — while the wall falls away
 *   4. it emerges onto the landing page, which settles into place underneath
 */
export function IntroExperience() {
  const [mounted, setMounted] = useState(true);
  const [entered, setEntered] = useState(false);
  const audioReady = useSyncExternalStore(subscribeAudioReady, areAudioAssetsReady, () => false);
  const rootRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const wallArtRef = useRef<HTMLDivElement>(null);
  const titleLayerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const enterWrapRef = useRef<HTMLDivElement>(null);
  // Mutable bag of SVG nodes, filled by ref callbacks and read by the per-frame renderer
  const [els] = useState(createPortalEls);
  const [binder] = useState(() => bindPortalEls(els));
  const enterFnRef = useRef<() => void>(() => {});
  const skipFn = useRef<() => void>(() => {});
  const hasFlownRef = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    const site = document.getElementById("site");

    const finish = () => {
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {}
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      if (site) gsap.set(site, { clearProps: "transform,transformOrigin,willChange" });
      html.dataset.intro = "done";
      if (!hasFlownRef.current) stopTunnelSound();
      setIntroPhase("reveal");
      setIntroPhase("done");
      lockScroll(false, "intro");
      setMounted(false);
      // SceneStage measures itself when it is built; a refresh here only repeats the layout work
      if (prefersReducedMotion()) requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    // Already seen this session (or finished by a previous effect run in Strict Mode)
    if (html.dataset.intro === "skip" || html.dataset.intro === "done") {
      finish();
      return;
    }

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    html.dataset.intro = "playing";
    setIntroPhase("playing");
    lockScroll(true, "intro");
    initSoundUnlock();
    void preloadAllAudio();

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {}, rootRef);

    const positionEnterCta = () => {
      const wrap = enterWrapRef.current;
      const tagline = rootRef.current?.querySelector<HTMLElement>(".intro-tagline");
      if (!wrap || !tagline) return;
      const r = tagline.getBoundingClientRect();
      if (r.height > 0) {
        const topPx = Math.min(window.innerHeight - 72, Math.round(r.bottom + 24));
        wrap.style.top = `${topPx}px`;
      }
    };

    /* ---------- reduced motion: wait for "Enter", then calm cross-fade ---------- */
    if (prefersReducedMotion()) {
      tl = gsap.timeline();
      tl.from(".title-art, .intro-tagline", { opacity: 0, duration: 0.6, stagger: 0.15 });
      rootRef.current?.setAttribute("data-ready", "");
      requestAnimationFrame(() => {
        positionEnterCta();
        const vp = viewport();
        const geo = measure();
        if (!geo) return;
        renderPortal(els, geo, vp, { cam: { x: vp.cx, y: vp.cy, z: 0 }, oIn: 1, glow: 1, extrude: 1, streak: 0, landingZ: 2 * P, visible: true, face: false });
        applyWallHole(vp, geo.ox, geo.oy, geo.ix * 1.03, geo.iy * 1.03);
      });
      const triggerReducedEnter = () => {
        if (hasFlownRef.current) return;
        hasFlownRef.current = true;
        setEntered(true);
        void unlockAudioNow();
        tl?.kill();
        tl = gsap.timeline({ onComplete: finish });
        tl.to(".intro-enter-wrap", { opacity: 0, duration: 0.2 }, 0)
          .add(() => setIntroPhase("reveal"))
          .to(rootRef.current, { opacity: 0, duration: 0.6, ease: "power1.out" });
      };
      enterFnRef.current = triggerReducedEnter;
      skipFn.current = triggerReducedEnter;
      return () => {
        cancelled = true;
        tl?.kill();
        ctx.revert();
      };
    }

    /** Locate the hollow of the first O inside the rendered title artwork. */
    function measure(): OGeometry | null {
      const box = logoRef.current;
      if (!box) return null;
      const r = box.getBoundingClientRect();
      const k = r.width / titleArt.width;
      const h = titleArt.hole;
      // the drawn tunnel is slightly larger than the (tilted) hole; the artwork's ring hides the overlap
      const ix = h.rx * k * 1.12;
      const iy = h.ry * k * 1.06;
      return { ox: r.left + h.cx * k, oy: r.top + h.cy * k, rx: ix * 1.9, ry: iy * 1.6, ix, iy, ex: 0, fs: r.height };
    }

    function applyWallHole(vp: Viewport, x: number, y: number, rx: number, ry: number) {
      const wall = wallRef.current;
      if (!wall) return;
      if (!isFinite(rx) || Math.min(rx, ry) > vp.diag * 1.4) {
        wall.style.visibility = "hidden";
        return;
      }
      wall.style.visibility = "visible";
      const m =
        rx < 0.5
          ? "none"
          : `radial-gradient(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent 97%, #000 100%)`;
      wall.style.maskImage = m;
      wall.style.webkitMaskImage = m;
    }

    const start = async () => {
      // Wait for fonts and the title artwork so nothing pops in mid-animation.
      const imgs = Array.from(rootRef.current?.querySelectorAll<HTMLImageElement>(".title-logo img") ?? []);
      await Promise.race([
        Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode().catch(() => undefined))]),
        new Promise((r) => setTimeout(r, 3500)),
      ]);
      if (cancelled) return;

      const vp = viewport();
      const geo = measure();
      if (!geo) return finish();

      // The camera ends exactly where the tunnel's exit fills the screen.
      const minR = Math.min(geo.ix, geo.iy);
      const sExit = (vp.diag * 1.08) / minR;
      const camEnd = P + DEPTH - P / sExit;
      const landingZ = camEnd;

      const state = { z: 0, pan: 0, oIn: 1 };
      const plug = rootRef.current?.querySelector<HTMLElement>(".title-plug");
      let revealed = false;
      let crossfaded = false;

      const triggerCrossfade = () => {
        if (crossfaded) return;
        crossfaded = true;
        crossfadeTunnelToWind(0.55);
      };

      // Rasterise the landing page at full resolution before shrinking it
      if (site) {
        site.style.transformOrigin = "0 0";
        site.style.willChange = "transform";
      }

      const render = () => {
        const cam: Camera = {
          x: vp.cx + (geo.ox - vp.cx) * state.pan,
          y: vp.cy + (geo.oy - vp.cy) * state.pan,
          z: state.z,
        };
        const c = state.z;
        const open = c > 0.09 * P;
        const res = renderPortal(els, geo, vp, {
          cam,
          oIn: state.oIn,
          glow: 1 - smoothstep(0.32 * P, 0.86 * P, c),
          extrude: 1 - smoothstep(0.3 * P, 0.78 * P, c),
          streak: smoothstep(0.62 * P, 0.95 * P, c) * (1 - smoothstep(camEnd - 120, camEnd, c)),
          landingZ,
          visible: open,
          face: false,
        });

        // Open the hollow of the O: the artwork's own O interior fades to reveal the tunnel
        if (plug) plug.style.opacity = (1 - smoothstep(0.1 * P, 0.38 * P, c)).toFixed(3);
        // The tunnel stays hidden until the O actually starts opening, so it never shows
        // through the hollow while the lettering is still animating in.
        if (portalRef.current) portalRef.current.style.opacity = open ? "1" : "0";

        if (open) applyWallHole(vp, res.holeX, res.holeY, res.holeRx, res.holeRy);
        else applyWallHole(vp, 0, 0, 0, 0);

        // Wall artwork + lettering live on the z = 0 plane
        const plane = layerTransform(0, cam, vp);
        const title = titleLayerRef.current;
        const art = wallArtRef.current;
        if (plane && Math.min(res.holeRx, res.holeRy) < vp.diag * 1.5) {
          if (title) {
            title.style.transform = plane.css;
            title.style.visibility = "visible";
          }
          if (art) art.style.transform = plane.css;
        } else if (title) title.style.visibility = "hidden";

        // Warm bloom as the camera crosses the face of the letter
        if (bloomRef.current) {
          const b = Math.exp(-(((c - P * 1.02) / 170) ** 2));
          bloomRef.current.style.opacity = (b * 0.42).toFixed(3);
        }

        // Landing page: a plane waiting behind the O
        if (site) {
          const { s, x, y } = res.landing;
          if (s >= 0.9999 && Math.abs(x - vp.cx) < 0.5 && Math.abs(y - vp.cy) < 0.5) site.style.transform = "none";
          else site.style.transform = `translate3d(${(x - s * vp.cx).toFixed(2)}px, ${(y - s * vp.cy).toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
        }

        if (!revealed && c > 0.9 * P) {
          revealed = true;
          setIntroPhase("reveal");
        }
        // As the camera emerges onto the full Hero plane, crossfade tunnel audio -> Hero wind
        if (!crossfaded && c >= P + (camEnd - P) * 0.76) {
          triggerCrossfade();
        }
      };

      render();
      positionEnterCta();
      gsap.set(rootRef.current, { visibility: "visible" });

      /* Phase 1 — Title screen paints in gold ink and holds until user clicks "Enter" */
      tl = gsap.timeline({ onUpdate: render });
      const logo = logoRef.current;
      inkReveal(tl, logo, 0.3, 1.8);
      tl.fromTo(".title-shine", { opacity: 1, backgroundPosition: "130% 0" }, { backgroundPosition: "-30% 0", duration: 1.1, ease: "power2.inOut" }, 1.95);
      tl.set(".title-shine", { opacity: 0 }, 3.05);
      tl.from(".intro-tagline", { opacity: 0, y: 14, letterSpacing: "0.9em", duration: 1.1, ease: "power2.out" }, 1.3);
      tl.from(".intro-sparkle", { scale: 0, opacity: 0, duration: 0.6, stagger: 0.08, ease: "back.out(3)" }, 1.9);
      tl.fromTo(".intro-enter-wrap", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" }, 1.65);
      // Everything is decoded and entrance tweens hold their start states: drop the loader
      rootRef.current?.setAttribute("data-ready", "");
      tl.to(state, { z: 70, duration: 2.2, ease: "sine.inOut" }, 0.4);

      /* Phase 2 — Clicked "Enter": unlock audio, play O-tunnel whoosh synced to camera flight -> Hero wind */
      enterFnRef.current = () => {
        if (cancelled || hasFlownRef.current) return;
        hasFlownRef.current = true;
        setEntered(true);
        void unlockAudioNow();

        tl?.kill();
        const flight = 3.1;
        tl = gsap.timeline({
          onUpdate: render,
          onComplete: () => {
            triggerCrossfade();
            finish();
          },
        });
        if (logo) tl.to(logo, { "--ink": "120%", duration: 0.25 }, 0);
        tl.set(".title-ink-edge", { opacity: 0 }, 0.2);
        tl.to(".intro-enter-wrap", { opacity: 0, y: 8, duration: 0.22, ease: "power2.in" }, 0);
        tl.to(".intro-tagline", { opacity: 0, duration: 0.38 }, 0.05);
        tl.to(state, { z: camEnd, duration: flight, ease: "power2.inOut" }, 0);
        tl.to(state, { pan: 1, duration: flight * 0.52, ease: "power2.inOut" }, 0.05);
        // Sync 2.517s O-tunnel whoosh (climax 1.25-2.25s) to camera dive through the O
        tl.call(() => playTunnelSound(), [], 0.14);

        if (process.env.NODE_ENV !== "production") (window as unknown as { __introTl?: gsap.core.Timeline }).__introTl = tl;
      };

      // Fast-forward (resize / Esc) = quick fly-through + smooth Hero wind handoff
      skipFn.current = () => {
        if (cancelled) return;
        void unlockAudioNow();
        if (!hasFlownRef.current) {
          hasFlownRef.current = true;
          setEntered(true);
        }
        tl?.kill();
        tl = gsap.timeline({
          onUpdate: render,
          onComplete: () => {
            triggerCrossfade();
            finish();
          },
        });
        if (logo) tl.to(logo, { "--ink": "120%", duration: 0.2 }, 0);
        tl.set(".title-ink-edge", { opacity: 0 }, 0.2);
        tl.to(".intro-enter-wrap, .intro-tagline", { opacity: 0, duration: 0.2 }, 0);
        tl.to(state, { z: camEnd, pan: 1, duration: 1.0, ease: "power2.in" }, 0.04);
      };
    };

    start();

    // A real resize mid-flight would invalidate the geometry — fast-forward instead.
    // (Ignore tiny changes such as mobile URL bars or scrollbars appearing.)
    const startSize = { w: window.innerWidth, h: window.innerHeight };
    const onResize = () => {
      if (Math.abs(window.innerWidth - startSize.w) > 40 || Math.abs(window.innerHeight - startSize.h) > 180) skipFn.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipFn.current();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      tl?.kill();
      ctx.revert();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [els]);

  if (!mounted) return null;

  return (
    <div
      id="intro-root"
      ref={rootRef}
      className="fixed inset-0 z-[100] overflow-hidden"
      role="region"
      aria-label="Intro animation: IEDC Bootcamp"
    >
      {/* Parchment wall with the O-shaped hole punched through it */}
      <div ref={wallRef} className="bg-parchment absolute inset-0" aria-hidden="true">
        <div ref={wallArtRef} className="absolute inset-0 origin-top-left will-change-transform">
          <div className="pattern-jaali absolute inset-0 opacity-50" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,240,200,0.9),transparent_65%)]" />
          <Mandala className="absolute left-1/2 top-1/2 h-[150vmin] w-[150vmin] -translate-x-1/2 -translate-y-1/2 opacity-[0.16]" />
          <Mandala className="absolute -left-[12vmin] -top-[12vmin] h-[44vmin] w-[44vmin] opacity-25" color="#800D12" />
          <Mandala className="absolute -bottom-[12vmin] -right-[12vmin] h-[44vmin] w-[44vmin] opacity-25" color="#800D12" />
          <div className="absolute inset-4 rounded-[28px] border-2 border-gold-deep/40 sm:inset-6" />
          <div className="absolute inset-6 rounded-[22px] border border-gold-deep/25 sm:inset-9" />
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-gold"
              style={{
                left: `${(i * 37) % 100}%`,
                top: `${(i * 53 + 11) % 100}%`,
                animationDelay: `${(i % 7) * 0.4}s`,
                boxShadow: "0 0 10px 2px rgba(249,185,0,.6)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Loader: in the server HTML and animated purely in CSS, so it is on screen from the first
          paint and stays until the artwork is decoded and the timeline is ready (see data-ready). */}
      <div className="intro-loader absolute inset-0 z-30 grid place-items-center" role="status" aria-live="polite">
        <div className="flex flex-col items-center">
          <div className="relative h-28 w-28 sm:h-32 sm:w-32">
            <Mandala className="loader-spin absolute inset-0 h-full w-full" color="#D58B13" />
            <Mandala className="loader-spin-rev absolute inset-[24%] h-[52%] w-[52%] opacity-80" color="#800D12" />
            <span className="loader-gem absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-gold-deep shadow-[0_0_14px_4px_rgba(249,185,0,.55)]" />
          </div>
          <p className="mt-7 font-accent text-[0.7rem] font-bold tracking-[0.5em] text-maroon/80 sm:text-xs">PREPARING THE COURT</p>
          <div className="mt-4 h-px w-44 overflow-hidden bg-gold-deep/25">
            <span className="loader-bar block h-full w-1/3 bg-gold-deep" />
          </div>
          <span className="sr-only">Loading</span>
        </div>
      </div>

      {/* Golden O ring + tunnel, drawn by the camera every frame */}
      <div ref={portalRef} className="absolute inset-0" style={{ opacity: 0 }} aria-hidden="true">
        <PortalSvg bind={binder} />
      </div>

      {/* Lettering on the same plane as the wall */}
      <div
        ref={titleLayerRef}
        className="absolute inset-0 flex origin-top-left items-center justify-center px-4 pb-20 sm:pb-24"
        aria-hidden="true"
      >
        <IntroTitle logoRef={logoRef} />
      </div>

      <div
        ref={bloomRef}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{ background: "radial-gradient(circle at center, #fff6d6 0%, rgba(255,214,107,.6) 35%, transparent 70%)" }}
        aria-hidden="true"
      />

      {/* Interactive Enter CTA: enabled once all audio buffers are preloaded & decoded */}
      <div
        ref={enterWrapRef}
        className="intro-enter-wrap pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4"
        style={{ top: "calc(50% + min(21vw, 212px, 27svh) + 28px)" }}
      >
        <button
          type="button"
          onClick={() => enterFnRef.current()}
          disabled={!audioReady || entered}
          aria-label={audioReady ? "Enter IEDC Bootcamp experience" : "Preparing audio before entering"}
          className={`inline-flex min-w-[172px] items-center justify-center gap-2.5 rounded-full border border-gold/70 bg-maroon px-8 py-3 font-accent text-xs font-bold uppercase tracking-[0.34em] text-parchment shadow-[0_12px_32px_-6px_rgba(128,13,18,0.5),0_0_24px_rgba(249,185,0,0.22)] transition-[transform,background-color,border-color,opacity] duration-300 hover:scale-[1.03] hover:border-gold hover:bg-maroon-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 ${
            entered ? "pointer-events-none" : "pointer-events-auto cursor-pointer"
          }`}
        >
          <span>{audioReady ? "Enter" : "Preparing Audio..."}</span>
          {audioReady && <span aria-hidden="true" className="text-gold">→</span>}
        </button>
      </div>

    </div>
  );
}
