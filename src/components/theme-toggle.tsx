"use client";

import type { ReactNode } from "react";

function toggle() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage can be blocked: the choice lasts until the page is closed.
  }
}

function Icon({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <svg
      role="img"
      aria-label={label}
      className={className}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/**
 * Both icons are always in the HTML and CSS shows one, from `data-theme`. Each one names its
 * own action, so the button has the right name without waiting for React.
 */
export function ThemeToggle({ toLight, toDark }: { toLight: string; toDark: string }) {
  return (
    <button type="button" onClick={toggle} className="theme-toggle nav-link -mr-3">
      <Icon label={toLight} className="theme-to-light">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </Icon>
      <Icon label={toDark} className="theme-to-dark">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
      </Icon>
    </button>
  );
}
