/**
 * Painting the globe and the gecko.
 *
 * Every function here takes a `View` rather than closing over the canvas
 * state, so none of it holds anything between frames. Clearing the canvas is
 * the caller's job: these draw, they do not manage the surface.
 */

import {
  advance,
  anyTangent,
  clamp,
  cross,
  norm,
  rotate,
  scale,
  sub,
  tangentToward,
  type V3,
} from "../sphere";
import {
  KNEE_PUSH,
  LEGS,
  REF_R,
  rgba,
  SEGMENTS,
  TILT,
  WIDTHS,
  type Proj,
  type View,
} from "./constants";
import type { Gecko } from "./gecko";

export function project(p: V3, view: View): Proj {
  const r = rotate(p, view.spin, TILT);
  return { sx: view.cx + r.x * view.R, sy: view.cy - r.y * view.R, z: r.z };
}

/** Stroke only the runs of a polyline on the requested hemisphere. */
function strokeHemisphere(
  pts: Proj[],
  closed: boolean,
  front: boolean,
  ctx: CanvasRenderingContext2D
) {
  const n = pts.length;
  const limit = closed ? n + 1 : n;
  ctx.beginPath();
  let pen = false;
  for (let i = 0; i < limit; i++) {
    const p = pts[i % n];
    if (front ? p.z > 0 : p.z <= 0) {
      if (pen) ctx.lineTo(p.sx, p.sy);
      else {
        ctx.moveTo(p.sx, p.sy);
        pen = true;
      }
    } else {
      pen = false;
    }
  }
  ctx.stroke();
}

export function drawGecko(gecko: Gecko, view: View, alpha: number) {
  const { ctx, R, body: BODY } = view;
  const { spine, feet } = gecko;
  const projected = spine.map((p) => project(p, view));
  // The gecko is opaque: it goes over the horizon rather than showing
  // through the cage. Truncate the body at the first node past the limb.
  let visible = 0;
  while (visible < SEGMENTS && projected[visible].z > 0) visible++;
  if (visible < 3) return;

  // Soften the cut while the head is close to the limb.
  const edge = clamp(projected[0].z / 0.16, 0, 1);
  const a = alpha * edge;
  if (a <= 0.02) return;

  const left: Proj[] = [];
  const right: Proj[] = [];
  for (let i = 0; i < visible; i++) {
    const node = spine[i];
    const ahead = spine[Math.max(0, i - 1)];
    const behind = spine[Math.min(SEGMENTS - 1, i + 1)];
    const fwd =
      tangentToward(node, ahead) ??
      (tangentToward(node, behind)
        ? scale(tangentToward(node, behind)!, -1)
        : anyTangent(node));
    const lat = norm(cross(node, fwd));
    const w = WIDTHS[i];
    left.push(project(norm(advance(node, lat, w).p), view));
    right.push(project(norm(advance(node, scale(lat, -1), w).p), view));
  }

  const outline = [...left, ...right.reverse()];
  ctx.beginPath();
  const first = outline[0];
  const last = outline[outline.length - 1];
  ctx.moveTo((last.sx + first.sx) / 2, (last.sy + first.sy) / 2);
  for (let i = 0; i < outline.length; i++) {
    const cur = outline[i];
    const next = outline[(i + 1) % outline.length];
    ctx.quadraticCurveTo(
      cur.sx,
      cur.sy,
      (cur.sx + next.sx) / 2,
      (cur.sy + next.sy) / 2
    );
  }
  ctx.closePath();
  ctx.fillStyle = rgba(BODY, 0.92 * a);
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = rgba(BODY, 0.5 * a);
  ctx.stroke();

  // Legs, drawn under nothing in particular — only when hip and foot are
  // both on the near side.
  ctx.lineWidth = Math.max(2, R / 95);
  ctx.lineCap = "round";
  ctx.strokeStyle = rgba(BODY, 0.75 * a);
  LEGS.forEach((leg, i) => {
    if (leg.node >= visible) return;
    const hip = projected[leg.node];
    const foot = project(feet[i], view);
    if (hip.z <= 0 || foot.z <= 0) return;
    const node = spine[leg.node];
    const ahead = spine[Math.max(0, leg.node - 1)];
    const fwd = tangentToward(node, ahead) ?? anyTangent(node);
    const lat = norm(cross(node, fwd));
    const kneeV = norm(
      advance(
        norm(scale(sub(node, scale(feet[i], -1)), 0.5)),
        scale(lat, leg.side),
        KNEE_PUSH
      ).p
    );
    const knee = project(kneeV, view);
    ctx.beginPath();
    ctx.moveTo(hip.sx, hip.sy);
    ctx.quadraticCurveTo(knee.sx, knee.sy, foot.sx, foot.sy);
    ctx.stroke();
  });

  // Eyes.
  const head = spine[0];
  const fwd = tangentToward(head, spine[1])
    ? scale(tangentToward(head, spine[1])!, -1)
    : anyTangent(head);
  const lat = norm(cross(head, fwd));
  const eyeOut = 4 / REF_R;
  const eyeFwd = 3 / REF_R;
  [1, -1].forEach((side) => {
    const base = advance(head, fwd, eyeFwd).p;
    const e = project(norm(advance(base, scale(lat, side), eyeOut).p), view);
    if (e.z <= 0) return;
    ctx.beginPath();
    ctx.arc(e.sx, e.sy, Math.max(1.6, R / 120), 0, Math.PI * 2);
    ctx.fillStyle = rgba([8, 12, 10], 0.9 * a);
    ctx.fill();
  });
}

/** The wireframe cage. Does not clear the canvas. */
export function drawGlobe(
  rings: V3[][],
  meridians: V3[][],
  nodes: V3[],
  view: View,
  alpha: number
) {
  const { ctx, accent: ACCENT, dim: DIM } = view;
  const ringsP = rings.map((r) => r.map((p) => project(p, view)));
  const meridiansP = meridians.map((m) => m.map((p) => project(p, view)));
  const nodesP = nodes.map((p) => project(p, view));

  // Far hemisphere first, faint — this is what sells "hollow".
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(DIM, 0.28 * alpha);
  ringsP.forEach((r) => strokeHemisphere(r, true, false, ctx));
  meridiansP.forEach((m) => strokeHemisphere(m, false, false, ctx));

  nodesP.forEach((p) => {
    if (p.z > 0) return;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, 1.1, 0, Math.PI * 2);
    ctx.fillStyle = rgba(DIM, 0.35 * alpha);
    ctx.fill();
  });

  // Near hemisphere.
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(ACCENT, 0.3 * alpha);
  ringsP.forEach((r) => strokeHemisphere(r, true, true, ctx));
  meridiansP.forEach((m) => strokeHemisphere(m, false, true, ctx));

  nodesP.forEach((p) => {
    if (p.z <= 0) return;
    // Brighter as it faces us, so the scatter breathes as the globe turns.
    const f = 0.35 + p.z * 0.65;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, 1.1 + p.z * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = rgba(ACCENT, 0.75 * f * alpha);
    ctx.fill();
  });
}
