'use client';

import Link from 'next/link';
import { FaEnvelope, FaLinkedin, FaGithub } from 'react-icons/fa';

const socials = [
  { href: 'mailto:mail@jake.ie', icon: <FaEnvelope className="w-6 h-6" />, label: 'Email' },
  { href: 'https://www.linkedin.com/in/jake-mcdermott-65a221359/', icon: <FaLinkedin className="w-6 h-6" />, label: 'LinkedIn' },
  { href: 'https://github.com/jake-mcdermott', icon: <FaGithub className="w-6 h-6" />, label: 'GitHub' },
];

export default function SocialIcons() {
  return (
    <div className="flex gap-7 pb-8 sm:pb-10">
      {socials.map((social, idx) => (
        <Link
          key={idx}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          className="transition-opacity duration-200 hover:opacity-70 transform hover:scale-110 active:scale-95"
          style={{ color: 'var(--text-primary)' }}
        >
          {social.icon}
        </Link>
      ))}
    </div>
  );
}
