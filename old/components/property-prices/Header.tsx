// src/components/property-prices/Header.tsx
"use client";

import React from "react";

export default function PageHeader() {
  return (
    <header className="bg-neutral-950 border-b border-neutral-800 px-6 sm:px-12 py-4 flex items-center justify-between">
      <h1 className="text-2xl font-bold tracking-tight">
        <a
          href="/"
          className="flex items-center hover:opacity-80 transition-opacity"
        >
          <span className="bg-gradient-to-r from-neutral-100 to-neutral-300 bg-clip-text text-transparent">
            jake.ie/
          </span>
          <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            property prices
          </span>
        </a>
      </h1>
    </header>
  );
}
