import { useEffect, useRef } from "react";
import {
  clamp,
  fromLatLon,
  unrotate,
  v3,
  type V3,
} from "./sphere";
import {
  easeOut,
  hexToRgb,
  IDLE_AFTER,
  lerp,
  SPIN_RATE,
  TILT,
  WANDER_EVERY,
  type Proj,
  type View,
} from "./globe/constants";
import { createGecko } from "./globe/gecko";
import {
  drawGecko,
  drawGlobe,
  project as projectTo,
} from "./globe/render";
import { buildStars, drawStars, drawPlanet } from "./globe/sky";
import { buildMeridians, buildNodes, buildRings } from "./globe/geometry";

/**
 * A hollow wireframe globe with a gecko walking on it.
 *
 * The globe is a lat/long cage plus a Fibonacci scatter of node points. It
 * spins slowly about its own axis under a fixed tilt, and rises up the
 * viewport as you scroll, so the page reads as descending past it — by the
 * time the experience section arrives the globe has set above you.
 *
 * The gecko is the same follow-the-leader IK chain as before, lifted onto the
 * sphere: spine nodes are unit vectors, the "distance" constraint is an
 * angular one along great circles, and the head walks geodesics toward
 * whatever point on the surface your cursor is over. Everything is stored in
 * body-fixed coordinates, so it sticks to the surface as the globe turns.
 *
 * One canvas, one rAF, no 3D library.
 */

/** Read the palette off the stylesheet so the canvas can never drift out of
 *  sync with the CSS tokens. */
function readPalette() {
  const css = getComputedStyle(document.documentElement);
  // Fallbacks match the dark palette, for the case where the custom
  // properties have not resolved yet.
  const accent = hexToRgb(css.getPropertyValue("--accent"), [53, 255, 138]);
  return {
    accent,
    dim: hexToRgb(css.getPropertyValue("--dim"), [78, 106, 91]),
    body: accent,
  };
}

export type GlobeProps = {
  theme?: string;
  /** Drop to a crawl: something is covering the globe and the reader is
   *  reading, not watching. This is what buys the overlay its blur. */
  throttled?: boolean;
  /** Fired once, after the first frame is on screen. The loader waits on it,
   *  so it must also fire on the paths that never reach the loop: reduced
   *  motion, and a canvas that hands back no 2D context. */
  onFirstFrame?: () => void;
};

export default function Globe({ theme, onFirstFrame, throttled }: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const palette = useRef(readPalette());
  /** Set by the canvas effect. Under reduced motion there is no loop, so a
   *  theme change has nothing to pick the new palette up: without this the
   *  still frame keeps the old theme's wireframe over the new background. */
  const redraw = useRef<(() => void) | null>(null);
  const firstFrame = useRef(onFirstFrame);
  firstFrame.current = onFirstFrame;
  const slow = useRef(false);
  slow.current = throttled === true;

  // Re-read on a theme change only. The canvas effect below keeps empty deps,
  // so it never re-runs: remounting it would reseed the gecko and the walk
  // would visibly jump.
  useEffect(() => {
    palette.current = readPalette();
    redraw.current?.();
  }, [theme]);

  useEffect(() => {
    let announced = false;
    /** Idempotent: the loader only needs to hear this once. */
    const announce = () => {
      if (announced) return;
      announced = true;
      firstFrame.current?.();
    };

    const canvas = canvasRef.current;
    if (!canvas) {
      announce();
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      // No 2D context at all. There will never be a frame, so release the
      // loader rather than leave it waiting on a promise that cannot settle.
      announce();
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;



    /* ---------- static geometry, built once ---------- */

    const rings = buildRings();
    const meridians = buildMeridians();
    const nodes = buildNodes();
    /* Positions are fractions of the viewport, so a resize moves the sky
       rather than regenerating it and making the stars jump. */
    const stars = buildStars();

    /* ---------- gecko ---------- */

    const gecko = createGecko();
    const { spine, feet } = gecko;

    /* ---------- viewport / scroll ---------- */

    let W = 0;
    let H = 0;
    let R = 300;
    let cx = 0;
    let cy = 0;
    let spin = 0;
    let globeEndY = 0;

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = clamp(Math.min(W, H) * 0.48, 140, 430);
      cx = W / 2;
      measureLayout();
    };

    /** Where the ground section starts. Cached rather than read per frame:
     *  getBoundingClientRect forces layout. */
    const measureLayout = () => {
      const end = document.querySelector("[data-globe-end]");
      globeEndY = end
        ? end.getBoundingClientRect().top + window.scrollY
        : H * 2;
    };
    measure();

    /**
     * Vertical centre of the globe for the current scroll position.
     *
     * Two rules, and the tighter one wins. The globe rises on its own slow
     * schedule over roughly one viewport of scroll (the reveal), but it must
     * always sit clear of the ground section — which is opaque, and would
     * otherwise bury the lower half of the globe and the gecko with it. Once
     * the ground catches up it pushes the globe out of frame.
     */
    const globeY = () => {
      const reveal = lerp(
        H * 1.22,
        H * 0.46,
        easeOut(clamp(window.scrollY / (H * 0.9), 0, 1))
      );
      const groundTop = globeEndY - window.scrollY;
      return Math.min(reveal, groundTop - R * 1.05);
    };

    /** Fade out only once the globe has essentially left the viewport. */
    const globeAlpha = () => clamp((cy + R) / (H * 0.3), 0, 1);

    /* ---------- pointer ---------- */

    let pointer: { x: number; y: number } | null = null;
    let lastMove = 0;
    let nextWander = 0;
    let wanderTarget: V3 | null = null;

    const onPointerMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      lastMove = performance.now();
      wanderTarget = null;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    /** Screen point to the surface point under it, in body-fixed coordinates.
     *  Outside the disc, the nearest point on the limb. */
    const screenToLocal = (mx: number, my: number): V3 => {
      const u = (mx - cx) / R;
      const v = -(my - cy) / R;
      const d2 = u * u + v * v;
      const view =
        d2 <= 1
          ? v3(u, v, Math.sqrt(1 - d2))
          : (() => {
              const l = Math.sqrt(d2);
              return v3(u / l, v / l, 0);
            })();
      return unrotate(view, spin, TILT);
    };

    /* ---------- drawing ---------- */

    /** Everything the renderer needs about where the globe is right now. */
    const view = (): View => ({ ctx, cx, cy, R, spin, ...palette.current });

    const project = (p: V3): Proj => projectTo(p, view());

    const draw = (alpha: number) => {
      ctx.clearRect(0, 0, W, H);
      if (alpha <= 0.02) {
        // A cleared canvas is still a painted frame as far as the loader is
        // concerned: the globe may legitimately start fully faded out.
        announce();
        return;
      }
      const v = view();
      const { accent, body } = palette.current;

      /* Sky first, so the cage and the gecko draw over it. The seconds clock
         is its own, not the spin, because the twinkle should not speed up
         when the globe does. */
      const t = performance.now() / 1000;
      drawStars(ctx, stars, W, H, t, accent, body, alpha, { cx, cy, r: R });
      /* Off to one side and high, but clamped inside the frame: at small
         radii the globe sits low and the planet would drift off the edge. */
      const pr = Math.max(24, R * 0.16);
      const px = Math.min(W - pr * 2.6, Math.max(pr * 2.6, cx + R * 1.3));
      const py = Math.max(pr * 1.8, cy - R * 0.8);
      drawPlanet(ctx, px, py, pr, t, accent, body, alpha * 0.9);

      drawGlobe(rings, meridians, nodes, v, alpha);
      drawGecko(gecko, v, alpha);
      announce();
    };

    /* ---------- loop ---------- */

    // The layout read above goes stale without any window resize: on a first
    // visit the web font lands after this effect runs, and on small screens it
    // reflows the hero past its min-height, moving the ground (68px at
    // 320x568). Re-read whenever the document's height actually changes.
    const layoutObserver = new ResizeObserver(() => {
      measureLayout();
      if (reduced) {
        cy = globeY();
        draw(globeAlpha());
      }
    });
    layoutObserver.observe(document.body);

    // Dev-only handle. The canvas has no other seam: everything here lives in
    // this closure, so a refactor of it cannot be verified from outside without
    // one. Stripped from the production bundle by the `import.meta.env.DEV`
    // guard, which Vite resolves to `false` and then dead-code-eliminates.
    if (import.meta.env.DEV) {
      (window as unknown as { __globe: unknown }).__globe = {
        /** Pin the spin so projections and screenshots are reproducible. */
        freeze(s: number) {
          spin = s;
          cy = globeY();
          draw(globeAlpha());
        },
        project: (p: V3) => project(p),
        view: () => ({ cx, cy, R, spin }),
        spine: () => spine.map((p) => ({ x: p.x, y: p.y, z: p.z })),
        feet: () => feet.map((p) => ({ x: p.x, y: p.y, z: p.z })),
      };
    }

    // Repaint on demand. The theme effect calls this; under reduced motion it
    // is the only thing that ever will.
    redraw.current = () => {
      cy = globeY();
      draw(globeAlpha());
    };

    if (reduced) {
      // Decorative motion is opt-out at the OS level. Render one still frame
      // so the page keeps its backdrop, then stop for good.
      cy = globeY();
      draw(globeAlpha());
      const onResizeStatic = () => {
        measure();
        cy = globeY();
        draw(globeAlpha());
      };
      window.addEventListener("resize", onResizeStatic);
      window.addEventListener("scroll", onResizeStatic, { passive: true });
      window.removeEventListener("pointermove", onPointerMove);
      return () => {
        redraw.current = null;
      layoutObserver.disconnect();
        window.removeEventListener("resize", onResizeStatic);
        window.removeEventListener("scroll", onResizeStatic);
      };
    }

    let raf = 0;
    let prev = performance.now();

    // ~12fps while something is over the globe.
    const THROTTLE_MS = 80;

    const tick = (now: number) => {
      if (slow.current && now - prev < THROTTLE_MS) {
        raf = requestAnimationFrame(tick);
        return;
      }
      // Clamp dt so a backgrounded tab does not resume with one enormous step.
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      spin = (spin + SPIN_RATE * dt) % (Math.PI * 2);
      cy = globeY();

      // Where the gecko wants to be.
      let target: V3;
      if (pointer && now - lastMove < IDLE_AFTER) {
        target = screenToLocal(pointer.x, pointer.y);
      } else {
        if (!wanderTarget || now > nextWander) {
          const lat = (Math.random() - 0.5) * 1.7;
          const lon = Math.random() * Math.PI * 2;
          wanderTarget = unrotate(fromLatLon(lat, lon), spin, TILT);
          nextWander = now + WANDER_EVERY;
        }
        target = wanderTarget;
      }

      gecko.step(dt, target);

      draw(globeAlpha());
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        prev = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      redraw.current = null;
      layoutObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky" aria-hidden="true" />;
}
