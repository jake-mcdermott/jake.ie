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
              flex items-center justify-start
              py-3 px-6
              rounded-2xl
              text-white text-base font-semibold
              bg-white/10 backdrop-blur-md
              border border-white/20
              hover:bg-white/15
              transition-colors duration-200
            "
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        );
      })}
    </section>
  );
}