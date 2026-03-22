// src/components/Header.tsx
'use client';

import Link from 'next/link';
import { Bungee } from 'next/font/google';
import { useEffect, useState } from 'react';

// Bungee for name (matches Hero)
const bungee = Bungee({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50
        bg-black
        border-b border-gray-900
        transition-all duration-300 ease-in-out
        ${scrolled ? 'border-gray-800' : 'border-gray-900'}
      `}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex items-center h-12 sm:h-14">
          <Link
            href="/"
            className={`
              text-xl sm:text-2xl md:text-3xl font-normal tracking-tight
              text-white hover:text-gray-300 transition-colors duration-200
              ${bungee.className}
            `}
          >
            Jake McDermott
          </Link>
        </div>
      </div>
    </header>
  );
}