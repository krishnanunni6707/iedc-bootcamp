/**
 * Painted artwork used across the site (transparent cutouts in /public/assets).
 * width/height are the intrinsic pixel sizes, used for aspect ratio and responsive srcsets.
 * To swap a piece, replace the file and update its size here.
 */
export const artwork = {
  palace: { src: "/assets/palace/rajput-palace.webp", width: 1400, height: 575 },
  /** fort panorama with sky cut out, used as the footer's skyline band (sky + watermark removed; see palace-panorama-original.webp) */
  panorama: { src: "/assets/palace/palace-panorama.webp", width: 2000, height: 250 },
  /** dune field with transparent sky (watermark patched); the hero's ground */
  /* fort wall with gates and chhatris (from illustrations/palacefooter.png) */
  fortWall: { src: "/assets/illustrations/palace-footer-wall.webp", width: 2400, height: 300 },
  /* court instruments (from illustrations/sitar.png, tabala.png, dol.png) */
  sitar: { src: "/assets/illustrations/sitar.webp", width: 600, height: 935 },
  tabla: { src: "/assets/illustrations/tabla.webp", width: 900, height: 622 },
  dhol: { src: "/assets/illustrations/dhol.webp", width: 900, height: 591 },
  harmonium: { src: "/assets/illustrations/harmonium.webp", width: 900, height: 594 },
  /* sitar, tabla and dhol arranged together (from illustrations/instruments.png) */
  ensemble: { src: "/assets/illustrations/instruments-ensemble.webp", width: 1200, height: 895 },
  /* swirling clouds (from illustrations/cloud1-3.png) */
  cloudHorizon: { src: "/assets/illustrations/cloud.png", width: 3061, height: 1312 },
  cloud1: { src: "/assets/illustrations/cloud1.webp", width: 900, height: 585 },
  cloud2: { src: "/assets/illustrations/cloud2.webp", width: 900, height: 755 },
  cloud3: { src: "/assets/illustrations/cloud3.webp", width: 900, height: 350 },
  /* cloud3 without its birds: the cloud each section mascot stands on */
  cloudSeat: { src: "/assets/illustrations/cloud-seat.webp", width: 900, height: 350 },
  desert: { src: "/assets/illustrations/desert-dunes.webp", width: 2000, height: 490 },
  chhatri: { src: "/assets/palace/chhatri-pavilion.webp", width: 900, height: 1222 },
  arch: { src: "/assets/illustrations/carved-arch.webp", width: 1000, height: 1353 },
  lotusSpray: { src: "/assets/flowers/lotus-spray.webp", width: 700, height: 1034 },
  lotusBloom: { src: "/assets/flowers/lotus-bloom.webp", width: 800, height: 761 },
  marigolds: { src: "/assets/flowers/marigold-bouquet.webp", width: 700, height: 1121 },
  lamp: { src: "/assets/illustrations/hanging-lamp.webp", width: 520, height: 1248 },
  /* floral corner flourish, bottom-left (from flowers/flower4.png, watermark removed) */
  flowerCorner: { src: "/assets/flowers/flower-corner.webp", width: 700, height: 981 },
  lotusVine: { src: "/assets/flowers/lotus-vine.webp", width: 700, height: 1047 },
  elephantWalking: { src: "/assets/elephant/royal-elephant-walking.webp", width: 1200, height: 963 },
  elephantStanding: { src: "/assets/elephant/royal-elephant-standing.webp", width: 1200, height: 873 },
  /* mascot leaning on a crescent cloud moon (from character/charaupdated2.png, watermark removed) */
  moonMascot: { src: "/assets/illustrations/moon-mascot.webp", width: 900, height: 753 },
  /* mascot poses (from assets/character/posN.png) */
  mascotPeeking: { src: "/assets/character/rig/mascot-peeking.webp", width: 700, height: 497 },
  mascotWaving: { src: "/assets/character/rig/mascot-waving.webp", width: 480, height: 930 },
  mascotPointing: { src: "/assets/character/rig/mascot-pointing-scroll.webp", width: 480, height: 732 },
  mascotThumbsUp: { src: "/assets/character/rig/mascot-thumbs-up.webp", width: 480, height: 1177 },
  mascotQuill: { src: "/assets/character/rig/mascot-quill.webp", width: 480, height: 705 },
  mascotPresenting: { src: "/assets/character/rig/mascot-presenting.webp", width: 480, height: 869 },
  mascotReading: { src: "/assets/character/rig/mascot-reading-scroll.webp", width: 480, height: 700 },
  mascotBuilder: { src: "/assets/character/rig/mascot-gear-thumbs-up.webp", width: 480, height: 863 },
  mascotWithLogo: { src: "/assets/character/rig/mascot-with-logo.webp", width: 720, height: 1197 },
  /* cinematic scroll backdrop architecture & desert scenes */
  jharokhaBalcony: { src: "/assets/palace/jharokha-balcony.webp", width: 614, height: 896 },
  royalCamel: { src: "/assets/illustrations/royal-camel.webp", width: 796, height: 870 },
  royalFortComplex: { src: "/assets/palace/royal-fort-complex.webp", width: 1024, height: 576 },
  palaceCourtyard: { src: "/assets/palace/palace-courtyard.webp", width: 1024, height: 576 },
  palaceGateWing: { src: "/assets/palace/palace-gate-wing.webp", width: 1015, height: 576 },
  tharDunes: { src: "/assets/illustrations/thar-dunes-panoramic.webp", width: 1024, height: 438 },
  campusMap: { src: "/assets/illustrations/campus-map.jpg", width: 1024, height: 576 },
} as const;

export type ArtworkName = keyof typeof artwork;
