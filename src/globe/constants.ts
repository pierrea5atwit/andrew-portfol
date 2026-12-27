/**
 * Every tunable the globe and the gecko are built from, plus the small
 * numeric helpers they share.
 *
 * These are all compile-time constants and pure functions: nothing here reads
 * the DOM or holds state, so this module is safe to import from anywhere.
 */

export type RGB = [number, number, number];

/** A point projected to screen space. `z` is the view-space depth, used both
 *  for hemisphere culling and for fading the far side of the cage. */
export type Proj = { sx: number; sy: number; z: number };

/** Everything the renderer needs to know about where the globe currently is.
 *  Passed explicitly so the drawing code holds no state of its own. */
export type View = {
  ctx: CanvasRenderingContext2D;
  cx: number;
  cy: number;
  R: number;
  spin: number;
  accent: RGB;
  dim: RGB;
  body: RGB;
};

/* ---------- globe geometry ---------- */

export const TILT = -0.34; // radians; a fixed axial lean so the poles are visible
export const SPIN_RATE = 0.058; // rad/s — a full turn takes just under two minutes
export const LATITUDES = [-66, -44, -22, 0, 22, 44, 66].map(
  (d) => (d * Math.PI) / 180
);
export const MERIDIANS = 12;
export const RING_SEGMENTS = 72;
export const MERIDIAN_SEGMENTS = 48;
export const NODE_COUNT = 44;

/* ---------- gecko ---------- */

/** All gecko dimensions are angles, derived once from a reference radius, so
 *  the creature keeps its proportions at any globe size. */
export const REF_R = 380;
/** Sizes the whole creature against the globe. At 1 the proportions match the
 *  old flat gecko exactly, which turned out to read as a smudge at globe
 *  scale — the legs were too small to see. */
export const GECKO = 1.5;
export const SEGMENTS = 16;
export const LINK = 0.037 * GECKO; // radians between spine nodes
export const WIDTHS = [
  7, 8, 10, 9, 8, 7.5, 7, 6.4, 5.8, 5, 4.2, 3.4, 2.7, 2, 1.4, 0.8,
].map((w) => (w / REF_R) * GECKO);
export const LEGS = [
  { node: 3, side: 1 },
  { node: 3, side: -1 },
  { node: 8, side: 1 },
  { node: 8, side: -1 },
];
export const LEG_REACH = (26 / REF_R) * GECKO;
export const LEG_FORWARD = (6 / REF_R) * GECKO;
export const KNEE_PUSH = (7 / REF_R) * GECKO;
export const STEP_TRIGGER = (30 / REF_R) * GECKO;
export const STEP_SPEED = 0.35;
export const MAX_TURN = 3.2; // rad/s of heading change
export const MAX_SPEED = 0.62; // rad/s along the surface

/** After this long without pointer movement the gecko wanders on its own. */
export const IDLE_AFTER = 4000;
export const WANDER_EVERY = 5200;

/* ---------- helpers ---------- */

export function hexToRgb(hex: string, fallback: RGB): RGB {
  const h = hex.replace("#", "").trim();
  if (h.length !== 6) return fallback;
  const n = Number.parseInt(h, 16);
  if (Number.isNaN(n)) return fallback;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
