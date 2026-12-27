/**
 * The globe's static cage, built once at mount.
 *
 * Every point is a unit vector in body-fixed coordinates: the cage does not
 * move, the view rotates around it. Pure functions, no state, no DOM.
 */

import { fibonacciSphere, fromLatLon, type V3 } from "../sphere";
import {
  LATITUDES,
  MERIDIAN_SEGMENTS,
  MERIDIANS,
  NODE_COUNT,
  RING_SEGMENTS,
} from "./constants";

/** One closed ring per line of latitude. */
export function buildRings(): V3[][] {
  return LATITUDES.map((lat) => {
    const pts: V3[] = [];
    for (let i = 0; i < RING_SEGMENTS; i++) {
      pts.push(fromLatLon(lat, (i / RING_SEGMENTS) * Math.PI * 2));
    }
    return pts;
  });
}

/** One open pole-to-pole arc per meridian. */
export function buildMeridians(): V3[][] {
  const meridians: V3[][] = [];
  for (let m = 0; m < MERIDIANS; m++) {
    const lon = (m / MERIDIANS) * Math.PI * 2;
    const pts: V3[] = [];
    for (let i = 0; i <= MERIDIAN_SEGMENTS; i++) {
      const lat = -Math.PI / 2 + (i / MERIDIAN_SEGMENTS) * Math.PI;
      pts.push(fromLatLon(lat, lon));
    }
    meridians.push(pts);
  }
  return meridians;
}

/** An even scatter of node points across the surface. */
export function buildNodes(): V3[] {
  return fibonacciSphere(NODE_COUNT);
}
