import ThemeToggle from "./ThemeToggle";
import { type Route } from "./useRoute";

/**
 * Sticky, glass, and above everything. Two destinations and his name, which
 * is the whole site: the nav exists so the gallery is reachable, not to
 * organise a hierarchy that does not exist.
 *
 * Buttons, not links: the hash is set by `go`, so a real anchor would race
 * the view transition and double-fire the hashchange. The brand is a button
 * too, for the same reason.
 */
export default function SiteNav({
  route,
  go,
  theme,
  onToggle,
}: {
  route: Route;
  go: (to: Route) => void;
  theme: "dark" | "light";
  onToggle: () => void;
}) {
  return (
    <nav className="sitenav" aria-label="Site">
      <div className="wrap sitenav__inner">
        <button
          type="button"
          className="sitenav__brand"
          onClick={() => go("home")}
        >
          andrew pierre
        </button>
        <ul>
          <li>
            <button
              type="button"
              onClick={() => go("home")}
              aria-current={route === "home" ? "page" : undefined}
            >
              work
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => go("gallery")}
              aria-current={route === "gallery" ? "page" : undefined}
            >
              gallery
            </button>
          </li>
          <li className="sitenav__theme">
            <ThemeToggle theme={theme} onToggle={onToggle} />
          </li>
        </ul>
      </div>
    </nav>
  );
}
