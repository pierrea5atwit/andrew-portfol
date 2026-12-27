import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";

/** Read what the inline boot script in index.html already decided, so there is
 *  only ever one source of truth for the initial value. */
function current(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(current);

  // Written during render, not in an effect, and deliberately so. Child effects
  // run before parent effects, so a child that reads the palette back out of
  // getComputedStyle (the canvas does) would see the previous theme's tokens if
  // this lived in useEffect. Idempotent, and guarded so it only touches the DOM
  // when the value actually differs.
  if (document.documentElement.dataset.theme !== theme) {
    document.documentElement.dataset.theme = theme;
  }

  useEffect(() => {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Private browsing and disabled storage both throw. The theme still
      // applies for this visit; it just will not be remembered.
    }
  }, [theme]);

  const toggle = useCallback(
    () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    []
  );

  return [theme, toggle];
}
