'use client';

import Image from 'next/image';
import TypingText from './TypingText';
import { useState } from 'react';
import { Bungee } from 'next/font/google';

const shadowsFont = Bungee({
  weight: '400',
  subsets: ['latin'],
});

export default function Hero() {
  const [loaded, setLoaded] = useState(false);

  return (
    <section className="w-full flex flex-col items-center justify-center">
      <div
        className={`
          mt-4 sm:mt-8 w-[150px] h-[150px] sm:w-[220px] sm:h-[220px]
          relative rounded-full overflow-hidden
          border-4 border-[var(--text-muted)]
          shadow-lg shadow-black/30 dark:shadow-white/10
          transition-all duration-500 ease-out
          ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
        `}
      >
        <Image
          src="/profile.jpg"
          alt="Jake McDermott"
          fill
          className="object-cover"
          priority
          onLoadingComplete={() => setLoaded(true)}
        />
      </div>

      <h1
        className={`
          text-4xl sm:text-5xl mt-3 sm:mt-5
          text-[var(--text-primary)]
          drop-shadow-md dark:drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]
          ${shadowsFont.className}
        `}
      >
        Jake McDermott
      </h1>

      <div className="max-w-4xl mx-auto">
        <TypingText />
      </div>
    </section>
  );
}