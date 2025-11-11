import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-4 border-t border-neutral-800 pt-6 pb-6 text-sm text-neutral-400">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-neutral-500">
          © {new Date().getFullYear()} jake.ie/statements. All rights reserved.
        </p>
        <nav className="flex gap-4">
          <Link href="/statements/privacy" className="hover:text-neutral-300">
            Privacy
          </Link>
          <Link href="/statements/about" className="hover:text-neutral-300">
            About
          </Link>
          <Link href="/statements/contact" className="hover:text-neutral-300">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
