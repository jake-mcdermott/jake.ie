import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import { bungee } from './fonts';

interface HeaderProps {
  breadcrumb?: { label: string; href?: string };
  /** The home page shows the name large in the page itself, so its header leaves it out. */
  hideName?: boolean;
}

/**
 * A quiet, floating header: no bar or border, just "Jake McDermott / Page"
 * small in Bungee on the page's own background, and the theme switch. Same
 * size and spacing as the train tracker's, so the site reads as one piece.
 */
export default function Header({ breadcrumb, hideName = false }: HeaderProps = {}) {
  const type = `text-base sm:text-lg font-normal tracking-[-0.01em] leading-none ${bungee.className}`;
  return (
    <header className="site-header">
      <div className="flex items-center gap-[7px] h-[52px] sm:h-[60px] px-[18px] sm:px-6">
        {!hideName && (
          <Link href="/" className={`header-title ${type}`}>
            {/* On a phone, with a page name after it, just "Jake" */}
            <span className={breadcrumb ? 'sm:hidden' : ''}>{breadcrumb ? 'Jake' : 'Jake McDermott'}</span>
            {breadcrumb && <span className="hidden sm:inline">Jake McDermott</span>}
          </Link>
        )}

        {breadcrumb && (
          <>
            <span className={`select-none opacity-70 ${type}`} style={{ color: 'var(--breadcrumb-slash)' }} aria-hidden="true">
              /
            </span>
            {breadcrumb.href ? (
              <Link href={breadcrumb.href} className={`transition-colors duration-200 ${type}`} style={{ color: 'var(--breadcrumb-here)' }}>
                {breadcrumb.label}
              </Link>
            ) : (
              <span className={type} style={{ color: 'var(--breadcrumb-here)' }}>
                {breadcrumb.label}
              </span>
            )}
          </>
        )}

        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
