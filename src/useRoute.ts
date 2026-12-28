import { useEffect, useState } from "react";

export type Route = "home" | "gallery";

/**
 * Two pages, so two states and the hash. No router dependency: one would be
 * 15 KB and a nested-route model for a site that has a home page and a wall
 * of pictures.
 *
 * Crossfades with the View Transitions API where it exists. That is the
 * whole reason this is not just `useState` -- the browser snapshots the old
 * page, swaps the DOM, and animates between the two, which no amount of CSS
 * on the incoming page can imitate. Where it does not exist the swap is
 * instant, which is the honest fallback rather than a janky imitation.
 */
function read(): Route {
  return window.location.hash.replace(/^#\/?/, "") === "gallery"
    ? "gallery"
    : "home";
}

type WithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export function useRoute(): [Route, (to: Route) => void] {
  const [route, setRoute] = useState<Route>(read);

  useEffect(() => {
    // Back and forward buttons, and anyone pasting a #/gallery link.
    const onHash = () => {
      const next = read();
      const doc = document as WithVT;
      if (doc.startViewTransition) doc.startViewTransition(() => setRoute(next));
      else setRoute(next);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    // The page title is the one piece of chrome a hash route does not update
    // on its own, and it is what a screen reader announces on navigation.
    document.title =
      route === "gallery"
        ? "Art Gallery - Andrew Pierre"
        : "Andrew Pierre - Portfolio & Testing Ground";
  }, [route]);

  // Setting the hash is enough; the listener above does the transition, so
  // a click and a back button take exactly the same path.
  const go = (to: Route) => {
    window.location.hash = to === "home" ? "/" : "/gallery";
  };

  return [route, go];
}
