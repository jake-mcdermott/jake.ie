"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { label: string; href: string; external?: boolean };

const NAV: NavItem[] = [
  { label: "Crime Data", href: "/crime" },
  { label: "PropertyMap", href: "https://propertymap.ie", external: true },
  { label: "CV", href: "/cv" },
];

const Header: React.FC = () => {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const Item = ({ item }: { item: NavItem }) => {
    const active = isActive(item.href);
    const ariaCurrent: React.AriaAttributes["aria-current"] = active ? "page" : undefined;

    const base =
      "group inline-flex items-center gap-2 rounded-md px-3 py-1.5 " +
      "text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30";
    const tone = active ? "text-white" : "text-zinc-400 hover:text-white";

    const label = (
      <span className="relative inline-block leading-tight">
        {item.label}
        {/* tight underline directly under the text */}
        <span
          aria-hidden
          className={`absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full 
                      bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 
                      transition-opacity duration-200 ${
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                      }`}
        />
      </span>
    );

    return item.external ? (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-current={ariaCurrent}
        className={`${base} ${tone}`}
      >
        {label}
      </a>
    ) : (
      <Link href={item.href} aria-current={ariaCurrent} className={`${base} ${tone}`}>
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0f0f11]/80 backdrop-blur border-b border-white/10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="h-14 flex items-center justify-between">
          {/* Brand */}
          <Link
            href="/"
            aria-label="Jake.ie — Home"
            className="text-white/95 hover:text-white font-semibold tracking-tight"
          >
            Jake.ie
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-2" aria-label="Primary">
            {NAV.map((item) => (
              <Item key={item.href} item={item} />
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
