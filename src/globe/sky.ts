/**
 * The field the globe hangs in: stars, and a small ringed body off to one
 * side.
 *
 * Same two inks as the globe and the same wireframe language, so this reads
 * as more of the same drawing rather than as a second effect layered on. The
 * stars do carry a visible twinkle, which is the one place the sky departs
 * from the globe's flat strokes.
 *
 * Pure: builds from a seed and draws into a context. No DOM, no state.
 */
import { type RGB, rgba } from "./constants";

export type Star = {
  /** Fractions of the viewport, so a resize repositions rather than rebuilds. */
  x: number;
  y: number;
  r: number;
  /** Twinkle phase and rate, fixed per star so they never pulse in unison. */
  phase: number;
  rate: number;
  /** A few stars get cross spikes; most are plain dots. */
  spike: boolean;
};

/** Deterministic, so the sky is the same every load and across a resize. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildStars(count = 150, seed = 20261228): Star[] {
  const rand = rng(seed);
  const out: Star[] = [];
  for (let i = 0; i < count; i++) {
    const r = 0.35 + rand() * 1.5;
    out.push({
      x: rand(),
      y: rand(),
      r,
      phase: rand() * Math.PI * 2,
      rate: 0.6 + rand() * 1.9,
      // Only the largest few get spikes; spikes on everything reads as noise.
      spike: r > 1.5 && rand() > 0.55,
    });
  }
  return out;
}

/**
 * `t` is seconds. `alpha` fades the whole sky with the page, and `avoid` is
 * the globe's screen circle, which stars keep clear of so the cage stays
 * readable.
 */
export function drawStars(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  w: number,
  h: number,
  t: number,
  accent: RGB,
  body: RGB,
  alpha: number,
  avoid: { cx: number; cy: number; r: number }
) {
  for (const s of stars) {
    const x = s.x * w;
    const y = s.y * h;

    // Keep the globe's face clear, fading out rather than cutting off.
    const d = Math.hypot(x - avoid.cx, y - avoid.cy);
    const clear = Math.min(1, Math.max(0, (d - avoid.r * 0.82) / (avoid.r * 0.3)));
    if (clear <= 0) continue;

    // Twinkle: never fully out, so nothing blinks.
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.rate + s.phase));
    const a = alpha * clear * tw;
    const col = s.r > 1.25 ? accent : body;

    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(col, a * 0.85);
    ctx.fill();

    if (s.spike) {
      const len = s.r * (3.2 + tw * 2.4);
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len);
      ctx.lineTo(x, y + len);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = rgba(col, a * 0.5);
      ctx.stroke();
    }
  }
}

/**
 * A small ringed body, drawn as a wireframe in the globe's own language: a
 * limb circle, two latitude ellipses, a terminator, and a tilted ring.
 */
export function drawPlanet(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  t: number,
  accent: RGB,
  body: RGB,
  alpha: number
) {
  const spin = t * 0.09;

  ctx.lineWidth = 1;

  // limb
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(accent, alpha * 0.4);
  ctx.stroke();

  // latitude lines, squashed by the same lean the globe has
  for (const lat of [-0.52, 0, 0.52]) {
    const ry = Math.abs(Math.sin(Math.acos(Math.sin(lat)))) * r * 0.32;
    const oy = cy + Math.sin(lat) * r * 0.9;
    const rx = Math.cos(lat) * r;
    ctx.beginPath();
    ctx.ellipse(cx, oy, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(body, alpha * 0.22);
    ctx.stroke();
  }

  // terminator: the lit edge, swinging slowly so the body reads as turning
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.abs(Math.cos(spin)) * r, r, 0, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(accent, alpha * 0.26);
  ctx.stroke();

  // the ring, front half brighter than the half passing behind
  const rr = r * 2.15;
  const rry = r * 0.42;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rr, rry, -0.42, Math.PI, Math.PI * 2);
  ctx.strokeStyle = rgba(body, alpha * 0.3);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, rr, rry, -0.42, 0, Math.PI);
  ctx.strokeStyle = rgba(accent, alpha * 0.55);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, rr * 0.8, rry * 0.8, -0.42, 0, Math.PI);
  ctx.strokeStyle = rgba(body, alpha * 0.3);
  ctx.stroke();
}
