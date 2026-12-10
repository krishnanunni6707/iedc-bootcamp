/**
 * Eye rig for the mascot poses, measured from the artwork (scripted pupil detection).
 * The rig images in /assets/character/rig/ have the painted pupils removed; live pupils are drawn on top.
 * Units: x, rx, ry, pr, sx, sy, ox, oy are % of the image width; y is % of the image height.
 * x/y = eye-white centre, rx/ry = eye-white radii, pr = pupil radius, sx/sy = max pupil travel,
 * hx/hy/hr = highlight offset and radius as fractions of the pupil radius.
 */
export type MascotEye = { x: number; y: number; rx: number; ry: number; pr: number; sx: number; sy: number; ox: number; oy: number; hx: number; hy: number; hr: number; pupil: string; sclera: string };

export const mascotEyes = {
  mascotPeeking: [
    { x: 41.57, y: 65.7, rx: 3.08, ry: 2.8, pr: 2.05, sx: 0.93, sy: 0.66, ox: -0.46, oy: 0.14, hx: 0.07, hy: -0.47, hr: 0.24, pupil: "#100e0d", sclera: "#fff0d8" },
    { x: 53.89, y: 58.14, rx: 2.62, ry: 2.23, pr: 1.67, sx: 0.87, sy: 0.49, ox: -0.43, oy: 0.1, hx: 0.11, hy: -0.34, hr: 0.26, pupil: "#0e0e0c", sclera: "#fff1d9" },
  ],
  mascotWaving: [
    { x: 35.19, y: 32.44, rx: 4.01, ry: 3.98, pr: 2.69, sx: 1.2, sy: 1.17, ox: -0.77, oy: 0.23, hx: 0.2, hy: -0.44, hr: 0.23, pupil: "#100d0d", sclera: "#ffefd3" },
    { x: 52.06, y: 31.0, rx: 3.42, ry: 3.1, pr: 2.08, sx: 1.24, sy: 0.93, ox: -0.79, oy: -0.06, hx: 0.21, hy: -0.26, hr: 0.27, pupil: "#0e0d0d", sclera: "#fff2d8" },
  ],
  mascotPointing: [
    { x: 46.2, y: 32.91, rx: 2.86, ry: 3.13, pr: 2.09, sx: 0.69, sy: 0.95, ox: -0.47, oy: 0.13, hx: 0.21, hy: -0.43, hr: 0.25, pupil: "#0e0d0e", sclera: "#ffeccf" },
    { x: 59.44, y: 31.87, rx: 2.61, ry: 2.63, pr: 1.69, sx: 0.84, sy: 0.86, ox: -0.47, oy: -0.08, hx: 0.23, hy: -0.31, hr: 0.26, pupil: "#0e0c0c", sclera: "#fff1d5" },
  ],
  mascotThumbsUp: [
    { x: 45.84, y: 33.16, rx: 4.29, ry: 4.55, pr: 3.2, sx: 0.96, sy: 1.21, ox: -0.51, oy: 0.01, hx: 0.21, hy: -0.46, hr: 0.24, pupil: "#131111", sclera: "#ffeccb" },
    { x: 66.24, y: 32.12, rx: 3.96, ry: 3.75, pr: 2.52, sx: 1.31, sy: 1.12, ox: -0.72, oy: -0.17, hx: 0.25, hy: -0.3, hr: 0.28, pupil: "#131111", sclera: "#ffeed1" },
  ],
  mascotQuill: [
    { x: 44.13, y: 31.93, rx: 2.84, ry: 2.57, pr: 1.52, sx: 1.24, sy: 0.97, ox: 0.8, oy: 0.32, hx: -0.3, hy: -0.42, hr: 0.3, pupil: "#110d0a", sclera: "#fcf5ed" },
    { x: 57.81, y: 33.48, rx: 3.17, ry: 3.06, pr: 1.92, sx: 1.16, sy: 1.05, ox: 0.59, oy: 0.37, hx: -0.29, hy: -0.55, hr: 0.24, pupil: "#15100b", sclera: "#fdf4e8" },
  ],
  mascotPresenting: [
    { x: 31.18, y: 30.85, rx: 3.29, ry: 3.35, pr: 2.35, sx: 0.85, sy: 0.91, ox: -0.48, oy: 0.06, hx: 0.23, hy: -0.45, hr: 0.24, pupil: "#131111", sclera: "#feeed2" },
    { x: 46.28, y: 29.91, rx: 2.92, ry: 2.9, pr: 1.9, sx: 0.93, sy: 0.91, ox: -0.53, oy: -0.11, hx: 0.22, hy: -0.33, hr: 0.25, pupil: "#110f11", sclera: "#ffefd3" },
  ],
  mascotReading: [
    { x: 51.62, y: 31.97, rx: 2.34, ry: 2.68, pr: 1.4, sx: 0.87, sy: 1.2, ox: 0.61, oy: 0.49, hx: -0.23, hy: -0.48, hr: 0.24, pupil: "#110f0d", sclera: "#faf7e9" },
    { x: 63.01, y: 32.67, rx: 2.49, ry: 2.86, pr: 1.57, sx: 0.85, sy: 1.21, ox: 0.54, oy: 0.5, hx: -0.23, hy: -0.51, hr: 0.21, pupil: "#12100e", sclera: "#fbf5ec" },
  ],
  mascotBuilder: [
    { x: 40.74, y: 34.17, rx: 3.33, ry: 3.68, pr: 2.5, sx: 0.74, sy: 1.07, ox: -0.52, oy: 0.19, hx: 0.21, hy: -0.47, hr: 0.24, pupil: "#110f0f", sclera: "#feefd1" },
    { x: 56.8, y: 32.83, rx: 3.1, ry: 3.14, pr: 2.07, sx: 0.93, sy: 0.97, ox: -0.65, oy: 0.09, hx: 0.21, hy: -0.37, hr: 0.25, pupil: "#100f0f", sclera: "#feedd4" },
  ],
  mascotWithLogo: [
    { x: 30.04, y: 31.85, rx: 3.1, ry: 3.0, pr: 2.05, sx: 0.9, sy: 0.85, ox: -0.4, oy: 0.05, hx: 0.22, hy: -0.42, hr: 0.26, pupil: "#12100f", sclera: "#fdf0d2" },
    { x: 43.94, y: 30.99, rx: 2.55, ry: 2.7, pr: 1.72, sx: 0.78, sy: 0.78, ox: -0.4, oy: -0.05, hx: 0.22, hy: -0.35, hr: 0.26, pupil: "#12100f", sclera: "#fff0d2" },
  ],
} satisfies Record<string, MascotEye[]>;

export type MascotPose = keyof typeof mascotEyes;
