'use client';

import Link from 'next/link';
import { FaFileAlt, FaHome, FaCar, FaBars } from 'react-icons/fa';

const links = [
  { label: 'Check out PropertyMap.ie', href: 'https://propertymap.ie', icon: <FaHome className="w-5 h-5 mr-3" /> },
  { label: 'Read or download my CV', href: '/cv', icon: <FaFileAlt className="w-5 h-5 mr-3" /> },
  { label: 'Live M50 traffic status', href: '/m50', icon: <FaCar className="w-5 h-5 mr-3" /> },
  { label: "View my crime insights page", href: '/crime', icon: <FaBars className="w-5 h-5 mr-3" /> },
];

export default function LinkButtons() {
  return (
    <section className="w-full max-w-md flex flex-col gap-4">
      {links.map((link, idx) => {
        const isExternal = link.href.startsWith('http');

        return (
          <Link
            key={idx}
            href={link.href}
            {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="
              group flex items-center justify-start
              py-3.5 px-6 rounded-xl
              text-gray-950 dark:text-gray-100
              bg-white/90 dark:bg-gray-900/30
              backdrop-blur-md
              border border-gray-300/70 dark:border-gray-700/40
              hover:bg-white dark:hover:bg-gray-900/50
              transition-all duration-300 ease-out
              shadow-sm hover:shadow-md
            "
          >
            <span className="
              text-gray-700 dark:text-gray-400 
              group-hover:text-gray-900 dark:group-hover:text-gray-200 
              transition-colors duration-200
            ">
              {link.icon}
            </span>
            <span className="font-semibold">
              {link.label}
            </span>
          </Link>
        );
      })}
    </section>
  );
}