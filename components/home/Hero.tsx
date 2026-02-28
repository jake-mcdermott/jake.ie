'use client';
import Image from 'next/image';
import TypingText from './TypingText';
import { useState } from 'react';
import { Bungee } from "next/font/google";

// Load it
const shadowsFont = Bungee({ weight: '400', subsets: ['latin'] });

export default function Hero() {
  const [loaded, setLoaded] = useState(false);

  return (
    <section className="w-full flex flex-col items-center justify-center">
      <div
        className={`mt-10 w-[180px] h-[180px] sm:w-[250px] sm:h-[200px] relative rounded-full overflow-hidden border-4 border-white shadow-lg transition-all duration-500 ease-out ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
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
      <h1 className={`text-4xl sm:text-5xl mt-4 sm:mt-6 ${shadowsFont.className}`}>
        Jake McDermott
      </h1>

      <div className="max-w-4xl mx-auto">
        <TypingText />
      </div>
    </section>
  );
}
