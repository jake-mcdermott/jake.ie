import Link from 'next/link';
import { FaEnvelope } from 'react-icons/fa';
import { FaBluesky } from 'react-icons/fa6';

const linkClass = 'inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity';

export default function Footer() {
  return (
    <footer className="site-footer mt-8 pb-6 flex justify-center gap-5 text-sm">
      <a href="https://tangled.org/jake.ie" target="_blank" rel="noopener noreferrer" className={linkClass}>
        {/* Tangled's own logo, served from their site. A plain <img> keeps it out of next/image's remote config. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://tangled.org/logos/dolly.svg" alt="" width={16} height={16} className="w-4 h-4 brightness-0 invert-[0.973] opacity-45 in-[.sakura]:invert-[0.071] in-[.sakura]:opacity-50" aria-hidden /> Tangled
      </a>
      <a href="https://bsky.app/profile/jake.ie" target="_blank" rel="noopener noreferrer" className={linkClass}>
        <FaBluesky className="w-4 h-4" aria-hidden /> Bluesky
      </a>
      <Link href="/email" className={linkClass}>
        <FaEnvelope className="w-4 h-4" aria-hidden /> Email me
      </Link>
    </footer>
  );
}
