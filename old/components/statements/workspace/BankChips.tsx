// File: /components/statements/BankChips.tsx
"use client";
import React from "react";
import type { Bank } from "./types";

interface Props {
  value: Bank | null;
  onChange: (b: Bank) => void;
}

const BANKS: Bank[] = ["AIB", "PTSB"];

export default function BankChips({ value, onChange }: Props) {
  return (
    <div className="flex gap-2">
      {BANKS.map((b) => {
        const active = value === b;
        return (
          <button
            key={b}
            type="button"
            onClick={() => onChange(b)}
            className={`px-3 py-2 text-xs rounded-lg border transition-colors ${
              active
                ? "bg-sky-600/30 border-sky-500 text-sky-200"
                : "bg-neutral-800 border-white/10 text-neutral-200 hover:bg-neutral-700"
            }`}
          >
            <span
              className={`inline-flex items-center justify-center h-5 w-5 rounded-sm text-[10px] font-bold mr-2 ${
                b === "AIB" ? "bg-fuchsia-600" : "bg-orange-500"
              }`}
            >
              {b[0]}
            </span>
            {b}
          </button>
        );
      })}
    </div>
  );
}
