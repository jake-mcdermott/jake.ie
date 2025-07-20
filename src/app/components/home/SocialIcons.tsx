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
          className="transition transform hover:scale-110 hover:text-white/90 text-white/60"
        >
          {social.icon}
        </Link>
      ))}
    </div>
  );
}
