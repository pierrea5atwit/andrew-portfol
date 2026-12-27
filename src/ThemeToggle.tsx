import type { Theme } from "./useTheme";

/**
 * A fixed control rather than a row item in the hero nav: the hero scrolls away
 * immediately, which would leave no way back. A sticky header would be a new
 * layout surface competing with the fixed canvas for stacking order, and would
 * need its own work at 375px; this costs neither.
 *
 * The label names the theme it switches *to*, which is what a screen reader
 * user needs to hear. aria-pressed carries the state, and the stylesheet reads
 * that attribute rather than a parallel class.
 */
export default function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: Theme;
  onToggle: () => void;
}) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="theme"
      onClick={onToggle}
      aria-pressed={theme === "light"}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <span aria-hidden="true">{theme === "dark" ? "◐" : "◑"}</span>
      <span className="theme__text" aria-hidden="true">
        {next}
      </span>
    </button>
  );
}
