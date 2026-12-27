/**
 * The gecko: a follow-the-leader IK chain that walks on a unit sphere.
 *
 * Spine nodes are unit vectors in body-fixed coordinates, so the creature
 * sticks to the surface as the globe turns underneath the view. The "distance"
 * between links is an angular one measured along great circles, and the head
 * walks geodesics toward whatever surface point it is given.
 *
 * The order of operations inside `step` is load-bearing: steer, then advance,
 * then constrain the chain, then replant feet. Moving the constrain pass before
 * the advance leaves the body a frame behind the head and the walk stops
 * reading as a walk.
 */

import {
  advance,
  angleBetween,
  anyTangent,
  constrain,
  cross,
  dot,
  norm,
  scale,
  sub,
  tangentToward,
  v3,
  type V3,
} from "../sphere";
import {
  LEG_FORWARD,
  LEG_REACH,
  LEGS,
  LINK,
  MAX_SPEED,
  MAX_TURN,
  SEGMENTS,
  STEP_SPEED,
  STEP_TRIGGER,
} from "./constants";

export type Gecko = {
  readonly spine: V3[];
  readonly feet: V3[];
  /** Place the creature at its starting pose. Called once at mount. */
  seed(): void;
  /** Advance one frame toward `target`, a surface point in body coordinates. */
  step(dt: number, target: V3): void;
};

export function createGecko(): Gecko {
  const spine: V3[] = [];
  const feet: V3[] = [];
  let heading: V3 = v3(0, 0, 0);

  const seed = () => {
    const start = norm(v3(0.15, 0.25, 1));
    let p = start;
    const dir = anyTangent(start);
    spine.length = 0;
    spine.push(p);
    for (let i = 1; i < SEGMENTS; i++) {
      const back = advance(p, scale(dir, -1), LINK);
      p = back.p;
      spine.push(p);
    }
    heading = tangentToward(spine[0], spine[1])
      ? scale(tangentToward(spine[0], spine[1])!, -1)
      : anyTangent(spine[0]);
    feet.length = 0;
    LEGS.forEach((leg) => {
      const n = spine[leg.node];
      feet.push(norm(advance(n, anyTangent(n), LEG_REACH).p));
    });
  };

  const step = (dt: number, target: V3) => {
    // Steer the heading toward the great circle to the target, then walk it.
    const want = tangentToward(spine[0], target);
    if (want) {
      const turn = Math.min(1, MAX_TURN * dt);
      const blended = norm({
        x: heading.x + (want.x - heading.x) * turn,
        y: heading.y + (want.y - heading.y) * turn,
        z: heading.z + (want.z - heading.z) * turn,
      });
      heading = norm(sub(blended, scale(spine[0], dot(blended, spine[0]))));
    }
    const gap = angleBetween(spine[0], target);
    if (gap > 0.012) {
      const stride = Math.min(MAX_SPEED * dt, gap);
      const moved = advance(spine[0], heading, stride);
      spine[0] = moved.p;
      heading = moved.dir;
    }

    // Follow-the-leader: every node sits exactly LINK from the one ahead.
    for (let i = 1; i < SEGMENTS; i++) {
      spine[i] = constrain(spine[i - 1], spine[i], LINK);
    }

    // Foot IK: a foot stays planted until its hip drags too far away.
    LEGS.forEach((leg, i) => {
      const node = spine[leg.node];
      const ahead = spine[Math.max(0, leg.node - 1)];
      const fwd = tangentToward(node, ahead) ?? anyTangent(node);
      const lat = norm(cross(node, fwd));
      const rest = norm(
        advance(
          advance(node, scale(lat, leg.side), LEG_REACH).p,
          fwd,
          LEG_FORWARD
        ).p
      );
      if (angleBetween(feet[i], rest) > STEP_TRIGGER) {
        const t = tangentToward(feet[i], rest);
        if (t) {
          feet[i] = advance(
            feet[i],
            t,
            angleBetween(feet[i], rest) * STEP_SPEED
          ).p;
        }
      }
    });
  };

  seed();
  return { spine, feet, seed, step };
}
