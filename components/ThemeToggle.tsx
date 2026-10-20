"use client";

import Icon from "./Icons";

export default function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("netcanvas-theme", isDark ? "dark" : "light");
    } catch {
      /* storage unavailable; theme still changes for this session */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="nc-icon-btn"
      aria-label="Toggle light and dark theme"
      title="Toggle theme"
    >
      <span className="nc-show-light">
        <Icon name="moon" />
      </span>
      <span className="nc-show-dark">
        <Icon name="sun" />
      </span>
    </button>
  );
}