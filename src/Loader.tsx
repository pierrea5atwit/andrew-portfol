import { useEffect } from "react";

/** Nothing may hold the curtain longer than this, whatever fails to resolve. */
const CEILING_MS = 2000;
const WIPE_MS = 280;
const FADE_MS = 220;

/**
 * Drives the load curtain in index.html through hold -> wipe -> fade -> gone.
 *
 * The point is that it covers real work. It waits on the web font and on the
 * canvas's first painted frame, so what you see resolve is the page actually
 * becoming ready, not a timer pretending. The ceiling exists because both of
 * those can fail to settle: a blocked woff2 rejects in some engines and hangs
 * in others, and a canvas with no 2D context never paints at all.
 */
export default function Loader({ firstFrame }: { firstFrame: Promise<void> }) {
  useEffect(() => {
    const boot = document.getElementById("boot");
    if (!boot) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let cancelled = false;
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    // Dev-only timeline. The curtain is gone long before anything outside the
    // page could observe it, so it records its own history instead.
    const mark = (what: string) => {
      if (!import.meta.env.DEV) return;
      const w = window as unknown as { __bootLog?: [string, number][] };
      (w.__bootLog ??= []).push([what, Math.round(performance.now())]);
    };
    mark("loader-mounted");

    const fonts = document.fonts
      ? // Rejects rather than hangs when the file 404s. Either way the ceiling
        // covers us; this just lets the common failure resolve promptly.
        document.fonts.ready.then(
          () => undefined,
          () => undefined
        )
      : Promise.resolve();

    const ceiling = new Promise<void>((res) =>
      after(CEILING_MS, () => {
        mark("ceiling-fired");
        res();
      })
    );

    fonts.then(() => mark("fonts-ready"));
    firstFrame.then(() => mark("first-frame"));

    Promise.race([Promise.all([fonts, firstFrame]), ceiling]).then(() => {
      if (cancelled) return;
      mark("race-settled");

      const dismiss = () => {
        mark("fade");
        boot.dataset.phase = "fade";
        after(FADE_MS, () => {
          boot.remove();
          mark("removed");
        });
      };

      if (reduced) {
        dismiss();
        return;
      }
      mark("wipe");
      boot.dataset.phase = "wipe";
      after(WIPE_MS, dismiss);
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [firstFrame]);

  return null;
}
