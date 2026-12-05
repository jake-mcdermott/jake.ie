"use client";

import { useEffect, useState } from "react";

/**
 * Keeps its contents hidden until the page's fonts have loaded, then fades them in.
 * Without it, the rows first draw in a fallback font and all jump when Bungee arrives,
 * because each row slides by a share of its own width.
 */
export default function FadeInWhenFontsReady({ className, readyClassName, children }: {
  className: string;
  readyClassName: string;
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const show = () => live && setReady(true);
    // Show anyway after a second, in case the font is slow or blocked.
    const fallback = setTimeout(show, 1000);
    if (document.fonts) document.fonts.ready.then(show);
    else show();
    return () => { live = false; clearTimeout(fallback); };
  }, []);
  return <div className={`${className} ${ready ? readyClassName : ""}`} aria-hidden="true">{children}</div>;
}
