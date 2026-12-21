"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";
const KEY = "theme";

/** The saved choice, if it is one of the two themes; anything else is ignored. */
function saved(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

/** Same rule as the script in layout.tsx: the saved choice, else the system setting. */
function preferred(): Theme {
  return saved() ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

const root = () => document.documentElement;
const getSnapshot = (): Theme => (root().getAttribute("data-theme") === "dark" ? "dark" : "light");
const getServerSnapshot = (): Theme | null => null;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/**
 * Light / dark switch. The script in layout.tsx sets the theme before the
 * first paint; this button flips it and saves the choice in this browser only
 * (localStorage "theme"). Until a choice is saved, the system setting decides.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // In development, React's Strict Mode remount resets the attributes on
  // <html>; put the theme back before paint. In production it's a no-op.
  useLayoutEffect(() => {
    root().setAttribute("data-theme", preferred());
  }, []);

  function toggle() {
    const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
    root().setAttribute("data-theme", next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode or storage disabled: the switch still works for this page.
    }
  }

  const label = theme === null ? "Switch theme" : theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-requires-js
      className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-fg text-fg transition-colors duration-200 hover:bg-fg hover:text-surface ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {theme === "dark" ? (
          // Sun: switch to light.
          <>
            <circle cx="10" cy="10" r="3.4" />
            <path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" />
          </>
        ) : (
          // Moon: switch to dark (also shown before the theme is known).
          <path d="M16.6 12.4A7 7 0 0 1 7.6 3.4a7 7 0 1 0 9 9Z" />
        )}
      </svg>
    </button>
  );
}
