import { useCallback } from "react";

/**
 * Reveal an element the first time it enters the viewport.
 *
 * One shared observer rather than one per element, and each element is
 * unobserved the moment it fires. Nothing re-triggers on the way back up: a
 * section that fades out again when you scroll past it reads as a bug.
 *
 * **Fails open.** Hiding content and waiting for a callback means that if the
 * callback never comes the content is gone for good, which is far worse than
 * losing an animation. So there is a geometric backstop, on a timer and on
 * scroll: anything still hidden that measurement says is on screen gets
 * revealed. It retires only once the observer has proved it reports real
 * intersections. Mere delivery is not proof, because an environment that
 * reports every element as not-intersecting forever would otherwise cancel
 * the net and leave the page blank.
 *
 * What is still pending is read from the DOM, never tracked in a Set here. An
 * earlier version kept one, and React's double-invoked mount in development
 * let a first-mount cleanup delete the node the second mount had just added,
 * emptying it while 31 elements sat hidden on the page. The DOM is the one
 * copy of this state that cannot drift.
 */
const BACKSTOP_MS = 600;

let observer: IntersectionObserver | null = null;
let backstop: number | null = null;
let hooked = false;
/** Set once the observer has reported a real intersection. */
let trustworthy = false;

const stillHidden = () =>
  document.querySelectorAll<HTMLElement>(".reveal:not(.is-in)");

function sweep() {
  backstop = null;
  if (trustworthy) return;
  const limit = window.innerHeight * 0.92;
  for (const el of stillHidden()) {
    const r = el.getBoundingClientRect();
    // Same reasoning as above: at or past the fold line counts as seen.
    if (r.top < limit) {
      el.classList.add("is-in");
      observer?.unobserve(el);
    }
  }
  if (stillHidden().length === 0) unhook();
}

function arm() {
  if (trustworthy || backstop !== null) return;
  backstop = window.setTimeout(sweep, BACKSTOP_MS);
}

/**
 * A sweep on the next tick, after layout has settled.
 *
 * Measuring inside the ref callback races the reflow: filtering the resume to
 * a shorter list makes the document shrink, the browser clamps the scroll
 * position, and entries slide up into view only after that. Measured during
 * the commit they look off-screen, so they would stay hidden until the 600ms
 * backstop caught them and the list would read as broken.
 */
let settle: number | null = null;
function armSettle() {
  if (trustworthy || settle !== null) return;
  settle = window.setTimeout(() => {
    settle = null;
    sweep();
  }, 0);
}

function unhook() {
  if (!hooked) return;
  window.removeEventListener("scroll", arm);
  hooked = false;
}

function shared(): IntersectionObserver | null {
  if (typeof IntersectionObserver === "undefined") return null;
  observer ??= new IntersectionObserver(
    (entries, obs) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        if (!trustworthy) {
          // A real intersection. Stand the backstop down.
          trustworthy = true;
          if (backstop !== null) clearTimeout(backstop);
          backstop = null;
          unhook();
        }
        e.target.classList.add("is-in");
        obs.unobserve(e.target);
      }
    },
    // Fire a little before the edge, so the motion finishes as it arrives
    // rather than starting once you are already looking at it.
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
  );
  return observer;
}

export function useReveal<T extends HTMLElement>() {
  return useCallback((node: T | null) => {
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = shared();
    if (!io) return; // No IntersectionObserver at all: leave it visible.

    // Already on screen? Then there is nothing to reveal: animating something
    // the reader is already looking at is just a flash. This also keeps the
    // resume filters honest, since re-filtering remounts every entry and
    // hiding them first would blank the list for as long as it took the
    // observer to answer.
    // Already on screen, or already scrolled past: either way there is
    // nothing to reveal. Requiring r.bottom > 0 here would hide anything
    // above the viewport, which is what a reload with a restored scroll
    // position hands you, and the sweep below could not recover it.
    const r = node.getBoundingClientRect();
    if (r.top < window.innerHeight) return;

    node.classList.add("reveal");
    io.observe(node);

    if (!trustworthy) {
      if (!hooked) {
        window.addEventListener("scroll", arm, { passive: true });
        hooked = true;
      }
      armSettle();
      arm();
    }
  }, []);
}
