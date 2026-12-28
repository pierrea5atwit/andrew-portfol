import { useEffect, useRef } from "react";
import { GALLERY } from "./data";
import { DIMS, orientationOf } from "./galleryDims";

/**
 * Vite resolves every image in the folder at build time, so `file` in
 * data.ts is just a name and a typo fails loudly here rather than 404ing in
 * front of a visitor.
 */
const IMAGES = import.meta.glob<string>("./assets/gallery/*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  import: "default",
});

function srcFor(file: string): string | null {
  const hit = Object.entries(IMAGES).find(([path]) => path.endsWith("/" + file));
  return hit ? hit[1] : null;
}

/**
 * A frame is a stack of three planes: a wireframe plane behind, the gilt
 * frame itself, and a thin gold plane in front. The two outer planes are
 * what make it read as an object suspended in the globe's mesh rather than
 * as a picture with a gold border.
 */
function Frame({ piece, i }: { piece: ReturnType<typeof Object>; i: number }) {
  const p = piece as (typeof GALLERY)[number];
  const src = srcFor(p.file);
  const dim = DIMS[p.file];
  const ref = useRef<HTMLDivElement>(null);

  if (!src) {
    // Loud in development, invisible in production: a missing picture should
    // not punch a hole in the wall for a visitor.
    if (import.meta.env.DEV) {
      console.warn(`[gallery] no image found for "${p.file}"`);
    }
    return null;
  }

  return (
    <figure className={`cell cell--${orientationOf(p.file)}`}>
      <div className="frame" ref={ref}>
        <div className="frame__outer">
          <div className="frame__inner">
            <img
              src={src}
              alt={p.title}
              /* Real dimensions, so the browser reserves the box before the
                 file lands and the wall does not jump as it fills. */
              width={dim?.[0]}
              height={dim?.[1]}
              loading={i < 2 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        </div>
      </div>
      <figcaption className="cap">
        <span className="cap__n">{String(i + 1).padStart(3, "0")}</span>
        <h2>{p.title}</h2>
        <p>{p.why}</p>
      </figcaption>
    </figure>
  );
}

export default function Gallery() {
  const grid = useRef<HTMLDivElement>(null);

  /* Frames lean toward the cursor and settle as they cross the middle of the
     viewport. One loop for the whole wall, not one per frame, and it only
     touches frames that are actually on screen. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = grid.current;
    if (!host) return;

    let mx = 0.5;
    let my = 0.5;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth;
      my = e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const frames = [...host.querySelectorAll<HTMLElement>(".frame")];
    const tick = () => {
      const mid = window.innerHeight / 2;
      for (const f of frames) {
        const r = f.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
        const off = (r.top + r.height / 2 - mid) / window.innerHeight;
        const ry = (mx - 0.5) * 14 - off * 4;
        const rx = -(my - 0.5) * 8 + off * 9;
        f.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        f.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        /* The highlight sweeps as the piece turns. Gilt that does not
           change under a moving light reads as paint. */
        f.style.setProperty("--sheen", `${(115 + ry * 2.6 - rx * 1.4).toFixed(1)}deg`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="gallery">
      <header className="hero wrap">
        <div className="hero__rule" />
        <h1 className="hero__title">
          Art <span className="gold">Gallery</span>
        </h1>
        <div className="hero__desc">
          <p>
            My <span className="tt">localhost</span> Pinterest board. Things I
            like, think are cool, or that represent how I see a problem, with a
            note on each about why it is hanging here.
          </p>
          <div className="hero__count">
            {String(GALLERY.length).padStart(3, "0")} pieces
          </div>
        </div>
      </header>

      <main className="wrap gallery__main">
        <div className="spine" aria-hidden="true" />
        {GALLERY.length === 0 ? (
          <p className="gallery__empty">
            The walls are up and the lighting is hung. Pictures go in
            <code> src/assets/gallery </code> with a note each in
            <code> data.ts</code>.
          </p>
        ) : (
          <div className="grid" ref={grid}>
            {GALLERY.map((p, i) => (
              <Frame key={p.file} piece={p} i={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
