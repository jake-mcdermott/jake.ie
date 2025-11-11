"use client";

import React from "react";
import Link from "next/link";

export default function StatementsHeader() {
  return (
    <header className="bg-neutral-950 border-b border-neutral-800 px-6 sm:px-12 py-4 flex items-center justify-between">
      {/* Site title */}
      <h1 className="text-2xl font-bold tracking-tight">
        <Link
          href="/statements"
          className="flex items-center hover:opacity-80 transition-opacity"
        >
          <span className="bg-gradient-to-r from-neutral-100 to-neutral-300 bg-clip-text text-transparent">
            jake.ie/
          </span>
          <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
            statements
          </span>
        </Link>
      </h1>

      {/* Bank links */}
      <nav className="flex items-center gap-4 text-sm">
        <Link
          href="/statements/aib"
          className="text-neutral-300 font-bold hover:text-white transition-colors"
        >
          AIB
        </Link>
        <Link
          href="/statements/ptsb"
          className="text-neutral-300 font-bold hover:text-white transition-colors"
        >
          Permanent TSB
        </Link>
      </nav>
    </header>
  );
}
