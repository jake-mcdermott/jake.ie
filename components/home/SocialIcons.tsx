'use client';

import Link from 'next/link';
import { FaEnvelope, FaLinkedin, FaGithub } from 'react-icons/fa';

const socials = [
  { href: 'mailto:mail@jake.ie', icon: <FaEnvelope className="w-5 h-5" />, label: 'Email' },
  { href: 'https://www.linkedin.com/in/jake-mcdermott-65a221359/', icon: <FaLinkedin className="w-5 h-5" />, label: 'LinkedIn' },
  { href: 'https://github.com/jake-mcdermott', icon: <FaGithub className="w-5 h-5" />, label: 'GitHub' },
];

export default function SocialIcons() {
  return (
    <div className="flex gap-6 pb-12">
      {socials.map((social, idx) => (
        <Link
          key={idx}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          className="
            text-gray-400 dark:text-gray-500
            hover:text-gray-100 dark:hover:text-gray-200
            transition-colors duration-200
            transform hover:scale-110 active:scale-95
          "
        >
          {social.icon}
        </Link>
      ))}
    </div>
  );
}