"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "sakura";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // Whatever the page started in: the saved choice, else the device's setting.
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "sakura");
  }, []);

  useEffect(() => {
    if (theme === null) return;
    const root = document.documentElement;
    root.classList.remove("dark", "sakura");
    root.classList.add(theme);
  }, [theme]);

  // Saved only when the visitor chooses, so until then the site follows their device.
  const toggle = () => setTheme((prev) => {
    const next = prev === "dark" ? "sakura" : "dark";
    try { localStorage.setItem("theme", next); } catch {}
    return next;
  });

  if (theme === null) return <div className="w-9 h-5" />;

  const isSakura = theme === "sakura";

  return (
    <button
      onClick={toggle}
      aria-label={isSakura ? "Switch to dark theme" : "Switch to light theme"}
      className="relative w-9 h-5 rounded-full cursor-pointer focus:outline-none flex-shrink-0"
      style={{ background: isSakura ? "#121212" : "#4a4a4a" }}
    >
      {/* Knob with icon */}
      <span
        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm flex items-center justify-center"
        style={{
          transform: isSakura ? "translateX(16px)" : "translateX(0)",
          transition: "transform 100ms ease",
        }}
      >
        {isSakura ? (
          // Sun
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#121212" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="4"/>
            <line x1="12" y1="2" x2="12" y2="5"/>
            <line x1="12" y1="19" x2="12" y2="22"/>
            <line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/>
            <line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/>
            <line x1="2" y1="12" x2="5" y2="12"/>
            <line x1="19" y1="12" x2="22" y2="12"/>
            <line x1="4.22" y1="19.78" x2="6.34" y2="17.66"/>
            <line x1="17.66" y1="6.34" x2="19.78" y2="4.22"/>
          </svg>
        ) : (
          // Moon
          <svg width="9" height="9" viewBox="0 0 24 24" fill="#4a4a4a" stroke="none">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
          </svg>
        )}
      </span>
    </button>
  );
}
