# IEDC Bootcamp · ASIET — Royal Rajasthani website

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Lenis · Motion · Lucide.
**Use pnpm only.**

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build && pnpm start
pnpm lint
```

## Replacing placeholder content

All text and event data lives in `src/data/` — UI components never hard-code content.

| File | What it controls |
| --- | --- |
| `event.ts` | Tagline, intro, date/venue labels, logo path, **registration** (status, `externalUrl` = registration form link), venue (address, map embed URL, directions URL), contact + socials |
| `about.ts` | About copy, mission/vision, “why join”, stats, the four experience cards |
| `tracks.ts` | Learning tracks, used by the "Preferred track" field in the registration form |
| `schedule.ts` | Days → items. Add a day and the day tabs appear automatically |
| `speakers.ts`, `team.ts` | People. Set `image: "/assets/speakers/…"` to show a photo; otherwise an illustrated placeholder is used |
| `sponsors.ts` | `titleSponsor` + scrolling `otherSponsors`. Set `logo: "/assets/sponsors/…"` to show a logo; otherwise an illustrated crest placeholder is used |
| `faq.ts` | Accordion questions/answers |

### Assets
- **Logo:** put the official file at `public/assets/logos/iedc-asiet-logo.png` (path set in `event.ts`). Until then a plain “IEDC | ASIET” text wordmark is shown.
- Reference banner (design reference only, not used as a background): `public/assets/IEDC Bootcamp Festival Banner.webp`.
- **Painted artwork** (your cutouts, converted to trimmed WebP; originals kept beside them) is listed in `src/data/artwork.ts` and drawn with `<ArtImage name="…">`:
  - `illustrations/desert-dunes.webp` (from `desert.png`, watermark patched): the hero ground
  - `palace/rajput-palace.webp`: hero, right (large, standing on the dunes)
  - `palace/chhatri-pavilion.webp`: hero, left, and inside the About arch
  - `illustrations/carved-arch.webp`: the About "jharokha" frame
  - `flowers/lotus-spray.webp`, `flowers/lotus-vine.webp`: side accents in About, Experience and FAQ
  - `flowers/lotus-bloom.webp` (from `lotus.png`): hero foreground, inside the About arch, above Speakers
  - `flowers/marigold-bouquet.webp` (from `flower3.png`): hero bottom corners, Experience left
  - `illustrations/hanging-lamp.webp` (from `hanging lamp.png`): every hanging lamp (hero, Team, FAQ) via `src/components/illustrations/HangingLamp.tsx`, which adds the chain, sway and flame glow
  - `palace/palace-panorama.webp`: footer skyline band (sky and watermark removed; untouched copy in `palace-panorama-original.webp`)
  - `illustrations/palace-footer-wall.webp` (from `palacefooter.png`, watermark patched): fort wall along the bottom of Venue
  - `illustrations/sitar.webp`, `tabla.webp`, `dhol.webp` (from `sitar.png`, `tabala.png`, `dol.png`, watermark removed) via `src/components/illustrations/Instrument.tsx`: sit at the screen edges beside the Schedule timeline (xl screens), spaced about one per screen, via `SideInstrument` in `src/components/illustrations/Instrument.tsx`; they fade in and out with scrolling (no movement); vertical ornamental gold chains (`OrnamentLink`) link sitar to dhol on the right and tabla to harmonium on the left, drawn downward as you scroll
  - `illustrations/harmonium.webp` (from `harmonium.png`, watermark removed): lower left of the Schedule timeline, chained to the tabla
  - `illustrations/instruments-ensemble.webp` (from `instruments.png`, watermark removed): rests at the bottom of the hero (bottom centre on phones, right of the buttons on larger screens)
  - `illustrations/cloud1–3.webp` (from the cloud PNGs, watermark removed): `cloud1` drifts on both sides of the hero title (md+ screens). The hero has no sun or birds.
  - `flowers/flower-corner.webp` (from `flower4.png`, watermark removed): floral corner flourish at the hero's bottom-left, mirrored bottom-right. A low bed of lotus and marigold blooms runs along the hero's bottom edge.
  - Speakers ("Voices of the Court"): `illustrations/moon-mascot.webp` (from `character/charaupdated2.png`, watermark removed: the mascot leaning on a crescent cloud) on the left of the heading, a plain `cloud2` crescent on the right, `cloud1` drifting below them, and hanging lamps at the edges.
  - `elephant/royal-elephant-walking.webp` (hero)
  - `character/mascot-*.webp` (from `character/pos1–8.png`): `mascot-peeking` (pos8) peeks over the hero title, its hands resting on the letter tops. The other poses appear beside section content on large screens via `src/components/illustrations/Mascot.tsx` (each stands on a golden cloud, `illustrations/cloud-seat.webp` = cloud3 without its birds; the cloud drifts in, then he hops onto it and they bob together): About (presenting), Events (thumbs-up), Schedule (pointing), Registration (quill), FAQ (reading), Contact (waving)
  - Live eyes: `character/rig/*.webp` are the same poses with the painted pupils removed; `src/components/illustrations/MascotArt.tsx` draws pupils over the eye whites (positions in `src/data/mascotEyes.ts`, measured from the art) and slides them toward the cursor. With no mouse (touch) or an idle cursor, the eyes glance around on their own.
- **Textures:** `textures/parchment-damask.webp` (all parchment/cream sections) and `textures/maroon-damask.webp` (maroon sections, footer, mobile menu) are mirror-tiled copies of `texture1.jpeg` / `texture2.jpeg`, applied in `globals.css` (`.bg-parchment`, `.bg-cream-paper`, `.bg-maroon-silk`).
- **Dividers:** `OrnamentalDivider` sits under every section heading; `SectionDivider` (full-width, drawn on scroll) marks the seams between sections in `src/app/page.tsx`.
- Small decorations (lanterns, marigolds, mandala, toran, sun, hills, the Venue skyline) are SVG components in `src/components/illustrations/`.

### Registration
There is no built-in form. Put the registration link (e.g. a Google Form) in `registration.externalUrl`; the "Register Now" buttons in the hero and the Registration section then open it in a new tab. While it is empty, the Registration button is disabled with a "link will be shared soon" note and the hero button scrolls to the Registration section.

## How the intro works
`src/components/intro/`
- `CameraScene.ts` — a tiny hand-rolled 3D camera: every layer is projected with `scale = P / distance` about a moving vanishing point.
- `IntroTitle.tsx` — the official IEDC BOOTCAMP title artwork (`public/assets/title/`, described in `src/data/title.ts`). The intro uses a "portal" copy whose first **O** hollow is transparent; `title.ts` stores that hole's position in artwork pixels (`hole`) — re-measure it if the artwork is ever replaced.
- `PortalTransition.tsx` — draws the golden O ring and the tunnel through its hollow (18 shaded cross-sections), the light at the end and the streaking motes, plus the landing-page projection.
- `IntroExperience.tsx` — GSAP timeline: title entrance → camera pans onto the O → flies through the hollow while the parchment wall (masked with the O-shaped hole) falls away → the real page (`#site`, scaled as a plane behind the O) settles to `transform: none`.

Plays once per browser session (`sessionStorage`), can be fast-forwarded with `Esc` (no on-screen skip button), and falls back to a calm cross-fade for `prefers-reduced-motion`.

A CSS-only loader ("Preparing the court") is part of the server HTML, so it shows from the first paint. The title stage stays hidden until fonts and the title artwork are decoded and the timeline is built (`#intro-root[data-ready]`); then the loader fades out as the gold-ink reveal starts.

## Scroll animations
`src/components/animation/ScrollController.tsx` (`useSectionScroll`) registers each section's ScrollTrigger animations only after the intro finishes, scoped to the section and reverted on unmount. Lenis is driven by GSAP's ticker (`SmoothScroll.tsx`) and is disabled for reduced-motion users.
