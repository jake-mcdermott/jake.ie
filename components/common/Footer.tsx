import { FaEnvelope, FaGithub } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="site-footer mt-8 pb-6 flex justify-center gap-5 text-sm">
      <a href="https://github.com/jake-mcdermott" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity">
        <FaGithub className="w-4 h-4" aria-hidden /> GitHub
      </a>
      <a href="mailto:mail@jake.ie" className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity">
        <FaEnvelope className="w-4 h-4" aria-hidden /> mail@jake.ie
      </a>
    </footer>
  );
}
