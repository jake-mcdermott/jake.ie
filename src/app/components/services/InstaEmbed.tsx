'use client';

import { useEffect, useRef } from 'react';

export default function InstagramEmbed() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    ref.current.innerHTML = `
<!-- Elfsight Instagram Feed | Untitled Instagram Feed -->
<script src="https://static.elfsight.com/platform/platform.js" async></script>
<div class="elfsight-app-7f42161d-da72-49db-80de-36d1d99b40ee" data-elfsight-app-lazy></div>  }, []);

  return (
    <div
      ref={ref}
      className="w-full mx-auto min-h-[700]"
    />
  );
}
