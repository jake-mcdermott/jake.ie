"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  console.log("[ThemeToggle] Component mounted. Initial theme state:", theme);

  // Load saved or system preference
  useEffect(() => {
    console.log("[ThemeToggle] First useEffect running (mount)");

    const saved = localStorage.getItem("theme");
    console.log("[ThemeToggle] Saved theme from localStorage:", saved);

    let initialTheme: "light" | "dark";

    if (saved === "light" || saved === "dark") {
      initialTheme = saved;
      console.log("[ThemeToggle] Using saved theme:", initialTheme);
    } else {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      initialTheme = prefersDark ? "dark" : "light";
      console.log("[ThemeToggle] No saved theme → using system preference:", prefersDark ? "dark" : "light");
    }

    setTheme(initialTheme);
  }, []);

  // Apply theme to document
  useEffect(() => {
    if (theme === null) {
      console.log("[ThemeToggle] Second useEffect skipped → theme still null");
      return;
    }

    console.log("[ThemeToggle] Applying theme:", theme);

    const root = document.documentElement;

    console.log("[ThemeToggle] Before apply → html classes:", root.classList.toString());

    root.classList.remove("dark", "light");
    root.classList.add(theme);

    console.log("[ThemeToggle] After apply → html classes:", root.classList.toString());

    localStorage.setItem("theme", theme);
    console.log("[ThemeToggle] Saved to localStorage:", theme);
  }, [theme]);

  const toggleTheme = () => {
    console.log("[ThemeToggle] Toggle clicked. Current theme:", theme);
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      console.log("[ThemeToggle] Switching to:", next);
      return next;
    });
  };

  if (theme === null) {
    console.log("[ThemeToggle] Rendering null (waiting for theme)");
    return null;
  }

  console.log("[ThemeToggle] Rendering button with theme:", theme);

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className={`
        fixed top-4 right-4 z-50 px-4 py-2 rounded-full font-medium text-sm
        bg-white/10 backdrop-blur-md border border-white/20 text-white
        hover:bg-white/20 transition-all duration-300 shadow-lg
        dark:bg-black/20 dark:border-white/10 dark:hover:bg-black/30
      `}
    >
      {theme === "dark" ? "🌞 Light" : "🌙 Dark"}
    </button>
  );
}