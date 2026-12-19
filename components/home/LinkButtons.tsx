import Link from 'next/link';
import { FaArrowRight, FaGlobe, FaUmbrellaBeach, FaFileAlt, FaTrain, FaWrench, FaChartBar, FaBriefcase } from 'react-icons/fa';

type HomeLink = {
  label: string;
  href: string;
  icon: React.ReactNode;
  /** Not a Next.js page (another app, or a static file, behind a rewrite), so it needs a normal link. */
  separateApp?: boolean;
};

const ICON = 'w-5 h-5 shrink-0';

const links: HomeLink[] = [
  {
    label: 'Technical Lead at Apata',
    href: 'https://apata.io',
    icon: <FaBriefcase className={ICON} />,
  },
  {
    label: 'Real time Irish Rail map',
    href: '/trains',
    icon: <FaTrain className={ICON} />,
    separateApp: true,
  },
  {
    label: 'The Missing Irish Rail Status Page',
    href: '/irish-rail-status',
    icon: <FaChartBar className={ICON} />,
  },
  {
    label: 'Check the next bank holiday',
    href: '/bank-holiday',
    icon: <FaUmbrellaBeach className={ICON} />,
  },
  {
    label: 'Please wait, loading Earth',
    href: '/earth',
    icon: <FaGlobe className={ICON} />,
    separateApp: true,
  },
  {
    label: 'If you need a plumber in NC',
    href: 'https://www.rightfirsttimeplumbing.com',
    icon: <FaWrench className={ICON} />,
  },
  {
    label: 'Read or download my CV',
    href: '/cv',
    icon: <FaFileAlt className={ICON} />,
  },
];

// Flat, thin-ruled boxes, like a newspaper's section links; the rule darkens on hover, instantly (no fade, so a quick sweep of the mouse doesn't trail).
const className =
  'home-link group flex items-center gap-4 text-left py-3.5 px-5 rounded-md';
const style = {
  color: 'var(--text-primary)',
  background: 'var(--background)',
  border: '1px solid var(--border)',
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
              className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-60"
              aria-hidden
            />
            {isExternal && <span className="sr-only"> (opens in a new tab)</span>}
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
