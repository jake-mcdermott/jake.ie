'use client';
import Link from 'next/link';
import { FaFileAlt, FaGithub, FaHammer, FaInstagram, FaDumbbell } from 'react-icons/fa';

const links = [
  { label: "I'll build your website", href: '/services', icon: <FaHammer className="w-5 h-5 mr-3" /> },
  { label: "See what I'm up to on Instagram", href: 'https://instagram.com/jake.mcdermo', icon: <FaInstagram className="w-5 h-5 mr-3" /> },
  { label: 'CV in case you want to hire me', href: '/cv.pdf', icon: <FaFileAlt className="w-5 h-5 mr-3" /> },
  { label: 'Check out my workout stuff', href: '/workout', icon: <FaDumbbell className="w-5 h-5 mr-3" /> },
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
            className="bg-white text-black py-3 px-6 rounded-full font-medium hover:bg-gray-200 transition flex items-center text-left justify-start"
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        );
      })}
    </section>
  );
}
