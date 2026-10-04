'use client';

import Link from 'next/link';
import { FaFileAlt, FaHome, FaCar, FaPen, FaBolt } from 'react-icons/fa';

const links = [
  { label: 'Read or download my CV', href: '/cv', icon: <FaFileAlt className="w-5 h-5 mr-3" /> },
  { label: 'See my GitHub', href: 'https://github.com/jake-mcdermott', icon: <FaFileAlt className="w-5 h-5 mr-3" /> },
  { label: 'Sparkling Water Power Rankings', href: '/sparkling-water', icon: <FaBolt className="w-5 h-5 mr-3" /> },
];

export default function LinkButtons() {
  return (
    <section className="w-full max-w-md flex flex-col gap-3 sm:gap-4">
      {links.map((link, idx) => {
        const isExternal = link.href.startsWith('http');
        return (
          <Link
            key={idx}
            href={link.href}
            {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="group flex items-center justify-start py-3 sm:py-3.5 px-5 sm:px-6 rounded-xl backdrop-blur-md transition-all duration-300 ease-out shadow-sm hover:shadow-md"
            style={{
              color: 'var(--text-primary)',
              background: 'color-mix(in srgb, var(--background) 60%, transparent)',
              border: '1px solid color-mix(in srgb, var(--text-muted) 30%, transparent)',
            }}
          >
            <span className="transition-colors duration-200">
              {link.icon}
            </span>
            <span className="font-semibold">{link.label}</span>
          </Link>
        );
      })}
    </section>
  );
}
