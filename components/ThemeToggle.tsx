"use client";

import { Icon } from "./Icons";

export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Storage can be blocked; the theme still changes for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className="rounded-lg p-2 transition-colors hover:bg-card"
    >
      <Icon name="sun" className="hidden size-6 dark:block" />
      <Icon name="moon" className="size-6 dark:hidden" />
    </button>
  );
}
