// src/components/Header.tsx
'use client';

import Link from 'next/link';
import { Bungee } from 'next/font/google';
import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

// Bungee for name (matches Hero)
const bungee = Bungee({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

interface HeaderProps {
  breadcrumb?: { label: string; href?: string };
}

export default function Header({ breadcrumb }: HeaderProps = {}) {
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
        site-header
        fixed top-0 left-0 right-0 z-50
        border-b
        ${scrolled ? 'shadow-sm' : ''}
      `}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex items-center h-12 sm:h-14 gap-2">

          <Link
            href="/"
            className={`
              header-title
              ${breadcrumb ? 'text-base sm:text-xl md:text-3xl' : 'text-xl sm:text-2xl md:text-3xl'} font-normal tracking-tight
              ${bungee.className}
            `}
          >
            {/* On mobile with breadcrumb, shorten to first name only */}
            <span className={breadcrumb ? 'sm:hidden' : ''}>{breadcrumb ? 'Jake' : 'Jake McDermott'}</span>
            {breadcrumb && <span className="hidden sm:inline">Jake McDermott</span>}
          </Link>

          {breadcrumb && (
            <>
              <span
                className={`select-none text-base sm:text-xl md:text-3xl font-normal ${bungee.className}`}
                style={{ color: 'var(--breadcrumb-slash)' }}
              >
                /
              </span>
              {breadcrumb.href ? (
                <Link
                  href={breadcrumb.href}
                  className={`text-base sm:text-xl md:text-3xl font-normal tracking-tight transition-colors duration-200 ${bungee.className}`}
                  style={{ color: 'var(--accent-light)' }}
                >
                  {breadcrumb.label}
                </Link>
              ) : (
                <span
                  className={`text-base sm:text-xl md:text-3xl font-normal tracking-tight ${bungee.className}`}
                  style={{ color: 'var(--accent-light)' }}
                >
                  {breadcrumb.label}
                </span>
              )}
            </>
          )}

          <div className="ml-auto">
            <ThemeToggle />
          </div>

        </div>
      </div>
    </header>
  );
}
