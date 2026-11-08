import Link from 'next/link';
import { FaArrowRight, FaFileAlt, FaTrain } from 'react-icons/fa';

type HomeLink = {
  label: string;
  href: string;
  icon: React.ReactNode;
  /** Served by another app behind a rewrite (not a Next.js page), so it needs a normal link. */
  separateApp?: boolean;
};

const ICON = 'w-5 h-5 shrink-0';

const links: HomeLink[] = [
  {
    label: 'Live Dublin train map',
    href: '/trains',
    icon: <FaTrain className={ICON} />,
    separateApp: true,
  },
  {
    label: 'Read or download my CV',
    href: '/cv',
    icon: <FaFileAlt className={ICON} />,
  },
];

const className =
  'group flex items-center gap-4 text-left py-3.5 px-5 rounded-xl transition-[border-color,box-shadow] duration-200 shadow-sm hover:shadow-md';
const style = {
  color: 'var(--text-primary)',
  background: 'color-mix(in srgb, var(--background) 75%, transparent)',
  border: '1px solid color-mix(in srgb, var(--text-muted) 28%, transparent)',
};

export default function LinkButtons() {
  return (
    <nav aria-label="Projects" className="mt-10 sm:mt-12 w-full max-w-md flex flex-col gap-3">
      {links.map((link) => {
        const isExternal = link.href.startsWith('http');
        const content = (
          <>
            <span style={{ color: 'var(--text-muted)' }}>{link.icon}</span>
            <span className="flex-1 min-w-0 font-semibold">{link.label}</span>
            <FaArrowRight
              className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-1 transition duration-200 group-hover:opacity-60 group-hover:translate-x-0"
              aria-hidden
            />
          </>
        );
        // Next's <Link> navigates client-side, which only works for its own pages.
        if (link.separateApp || isExternal) {
          return (
            <a
              key={link.href}
              href={link.href}
              {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className={className}
              style={style}
            >
              {content}
            </a>
          );
        }
        return (
          <Link key={link.href} href={link.href} className={className} style={style}>
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
