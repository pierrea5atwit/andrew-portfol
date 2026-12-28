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

import { RESUME, type MarkId } from "./data";

export type Mark =
  | { kind: "logo"; src: string }
  | { kind: "ghost"; text: string };

const LOGOS: Record<string, string> = {
  c,
  dynatrace,
  java,
  javascript,
  python,
  typescript,
};

/**
 * Five names, not six. CodeWiz is absent on purpose: the Camp Coach entry
 * takes the Python logo, because teaching Python is what that entry is.
 */
const GHOSTS: Record<string, string> = {
  "ghost-liberty-mutual": "Liberty Mutual",
  "ghost-nsbe": "National Society of Black Engineers",
  "ghost-wentworth": "Wentworth Institute of Technology",
  "ghost-hria": "Health Resources in Action",
  "ghost-ai4all": "AI4ALL",
};

export function markFor(id: MarkId | undefined): Mark | null {
  if (!id) return null;
  const src = LOGOS[id];
  if (src) return { kind: "logo", src };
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
