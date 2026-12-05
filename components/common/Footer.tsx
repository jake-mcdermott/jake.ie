import Link from 'next/link';
import { FaEnvelope, FaGithub } from 'react-icons/fa';
import { FaBluesky } from 'react-icons/fa6';

const linkClass = 'inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity';

export default function Footer() {
  return (
    <footer className="site-footer mt-8 pb-6 flex justify-center gap-5 text-sm">
      <a href="https://github.com/jake-mcdermott" target="_blank" rel="noopener noreferrer" className={linkClass}>
        <FaGithub className="w-4 h-4" aria-hidden /> GitHub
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
