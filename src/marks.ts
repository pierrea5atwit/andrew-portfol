/**
 * Resolves a resume entry's mark to something renderable.
 *
 * This is the only module that imports the logo files, so `data.ts` stays
 * pure content and Vite's asset graph has exactly one entry point into
 * `assets/logos/`.
 *
 * Two kinds, because only six marks exist as clean vectors. A logo is a real
 * brand mark; a ghost is the organization's name set as a watermark, used
 * where no vector is published. Nothing is traced or approximated: an
 * almost-right logo misrepresents the organization it belongs to.
 *
 * See `assets/logos/LICENSES.md` for provenance and the trademark note.
 */
import c from "./assets/logos/c.svg";
import dynatrace from "./assets/logos/dynatrace.svg";
import java from "./assets/logos/java.svg";
import javascript from "./assets/logos/javascript.svg";
import python from "./assets/logos/python.svg";
import typescript from "./assets/logos/typescript.svg";

/* Supplied by Andrew, 2026-12-27. Raster, because none of these three
   publishes a vector: trimmed to the artwork, capped at 110px tall (the
   mark renders at 52px, so this covers a 2x screen) and quantized to a
   handful of colors, which took the three from 59 KB to 8.9 KB. */
import ai4all from "./assets/logos/ai4all.png";
import hria from "./assets/logos/hria.png";
import libertyMutual from "./assets/logos/liberty-mutual.png";
import nsbe from "./assets/logos/nsbe.png";
import wentworth from "./assets/logos/wentworth.png";

import { RESUME, type MarkId } from "./data";

export type Mark =
  | {
      kind: "logo";
      src: string;
      /** Monochrome artwork: flip it so it reads on a dark background. */
      invertOnDark?: boolean;
      /** Full-color artwork containing dark ink: give it a light ground. */
      plateOnDark?: boolean;
      /** A wordmark rather than a square icon; needs a wider gutter. */
      wide?: boolean;
    }
  | { kind: "ghost"; text: string };

const LOGOS: Record<string, string> = {
  c,
  dynatrace,
  java,
  javascript,
  python,
  typescript,
  ai4all,
  hria,
  "liberty-mutual": libertyMutual,
  nsbe,
  wentworth,
};

/* Liberty Mutual's mark is black artwork on transparency, so on the dark
   theme it would be black on near-black. Inverting turns it white, which is
   how the brand itself renders it on dark backgrounds. The other two carry
   their own color and are legible either way. */
const INVERT_ON_DARK = new Set(["liberty-mutual"]);

/* Wordmarks, not icons. The language marks are square and sit in a narrow
   gutter; these three run two to three times wider at the same height, and
   the gutter the entry reserves has to match the mark that goes in it or
   the text runs underneath. */
const WIDE = new Set(["liberty-mutual", "hria", "ai4all"]);

/* Full-color crests carrying black ink -- Wentworth's shield and wordmark,
   NSBE's torch and letters -- which would disappear into a near-black page.
   Inverting is not an option the way it is for Liberty Mutual: these have
   real brand colors and flipping them would produce a logo that is simply
   wrong. They get a light ground instead, which is how both organizations
   present them on dark backgrounds. */
const PLATE_ON_DARK = new Set(["wentworth", "nsbe"]);

/**
 * Empty. Andrew supplied artwork for all six organizations that publish no
 * public vector, so every marked entry now carries a real logo. Kept as the
 * fallback path for any organization added later with no usable file --
 * nothing here is ever traced or approximated.
 */
const GHOSTS: Record<string, string> = {};

export function markFor(id: MarkId | undefined): Mark | null {
  if (!id) return null;
  const src = LOGOS[id];
  if (src) {
    return {
      kind: "logo",
      src,
      invertOnDark: INVERT_ON_DARK.has(id),
      plateOnDark: PLATE_ON_DARK.has(id),
      wide: WIDE.has(id),
    };
  }
  const text = GHOSTS[id];
  if (text) return { kind: "ghost", text };
  return null;
}

/* TEMPORARY dev probe. Vite folds `import.meta.env.DEV` to false in a
   production build and drops this block; the closing checks grep `dist/` for
   `__marks` to prove it. Removed before the branch is finished. */
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__marks = {
    rows: () => RESUME.map((e) => [e.kind, e.title, e.mark ?? null]),
    resolve: (id: MarkId | undefined) => markFor(id),
    ids: () => [...new Set(RESUME.map((e) => e.mark).filter(Boolean))],
  };
}
