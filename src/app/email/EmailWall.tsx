"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./email.module.css";

export type WallRow = {
  font: string;       // font class name
  text: string;       // the words, with their trailing gap
  pace: number;       // seconds to travel 3000px: lower is faster
  main?: boolean;     // the bright, readable row
};

type Fit = { copies: number; unit: number };

/**
 * The rows of the email wall. Once the fonts have loaded, it measures one copy of each row's
 * words, repeats them just enough to cover the screen plus one copy, and slides each row by
 * exactly one copy before starting over. So a row can never run out of words, and each strip
 * stays short enough for the browser to keep drawn even when it moves fast.
 */
export default function EmailWall({ rows }: { rows: WallRow[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState<Fit[] | null>(null);

  useEffect(() => {
    let live = true;
    const measure = () => {
      const wall = ref.current;
      if (!live || !wall) return;
      const width = wall.clientWidth;
      const next = [...wall.querySelectorAll<HTMLElement>("[data-unit]")].map((el) => {
        const unit = el.getBoundingClientRect().width || 1;
        return { unit, copies: Math.ceil(width / unit) + 1 };
      });
      setFits(next);
    };
    // Measure once the fonts are in (or after a second, if they're slow), and again on resize.
    const fallback = setTimeout(measure, 1000);
    if (document.fonts) document.fonts.ready.then(measure);
    else measure();
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => { clearTimeout(timer); timer = setTimeout(measure, 150); };
    window.addEventListener("resize", onResize);
    return () => {
      live = false;
      clearTimeout(fallback);
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.rows} ${fits ? styles.ready : ""}`} aria-hidden="true">
      {rows.map((row, i) => {
        const fit = fits?.[i];
        const copies = fit?.copies ?? 1;
        const rowStyle = fit
          ? ({
              "--unit": `${fit.unit}px`,
              "--duration": `${(row.pace * fit.unit) / 3000}s`,
              // Each row starts at a different point, so the copies never line up in columns.
              "--delay": `-${(((i * 37) % 100) / 100) * ((row.pace * fit.unit) / 3000)}s`,
              "--direction": i % 2 ? "reverse" : "normal",
            } as React.CSSProperties)
          : undefined;
        return (
          <span key={i} className={`${styles.row} ${row.font} ${row.main ? styles.main : ""}`}>
            <span className={`${styles.track} ${fit ? styles.moving : ""}`} style={rowStyle}>
              {Array.from({ length: copies }, (_, c) => (
                <span key={c} data-unit={c === 0 ? "" : undefined}>{row.text}</span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
}
