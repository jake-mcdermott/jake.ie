// /components/statements/ui/ControlsBar.tsx
"use client";
import React from "react";
import { Calendar } from "lucide-react";

function cmpMonth(a: string, b: string) {
  // "YYYY-MM" comparison
  if (!a || !b) return 0;
  const [ay, am] = a.split("-").map(Number);
  const [by, bm] = b.split("-").map(Number);
  if (ay !== by) return ay - by;
  return (am || 0) - (bm || 0);
}

function fmtMonthLabel(m: string) {
  // "2025-08" -> "Aug 2025"
  const d = new Date(`${m}-01T00:00:00`);
  return d.toLocaleString("en-IE", { month: "short", year: "numeric" });
}

function MonthSelect({
  label,
  value,
  onChange,
  months,
  min, // earliest selectable (disable anything before)
  max, // latest selectable (disable anything after)
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  months: string[]; // e.g. ["2023-11","2023-12","2024-01", ...] sorted asc/desc either is fine
  min?: string;
  max?: string;
}) {
  return (
    <label className="relative inline-flex items-center" aria-label={label}>
      <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none pl-9 pr-8 bg-neutral-900/90 text-white border border-neutral-700
                   hover:border-neutral-500 focus:border-emerald-400 focus:outline-none
                   focus:ring-2 focus:ring-emerald-400/30 rounded px-2 py-1.5 text-sm min-w-[180px]"
      >
        {months.map((m) => {
          const disabled =
            (min && cmpMonth(m, min) < 0) || (max && cmpMonth(m, max) > 0);
        return (
          <option key={m} value={m} disabled={!!disabled}>
            {fmtMonthLabel(m)}
          </option>
        );
        })}
      </select>
      {/* simple caret */}
      <span className="pointer-events-none absolute right-2 text-neutral-500 select-none">▾</span>
    </label>
  );
}

export default function ControlsBar({
  from, to, q, setFrom, setTo, setQ, onPickFile, months,
}: {
  from: string; to: string; q: string;
  setFrom: (v:string)=>void; setTo: (v:string)=>void; setQ: (v:string)=>void;
  onPickFile: (file: File)=>void;
  months: string[]; // pass available months here
}) {
  // enforce from ≤ to by adjusting the other end if needed
  function handleFromChange(next: string) {
    setFrom(next);
    if (to && cmpMonth(next, to) > 0) setTo(next); // snap 'to' forward
  }
  function handleToChange(next: string) {
    setTo(next);
    if (from && cmpMonth(from, next) > 0) setFrom(next); // snap 'from' back
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label
        htmlFor="file-upload"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 
                   text-black font-semibold hover:bg-emerald-400 transition cursor-pointer"
      >
        Upload File
      </label>
      <input
        id="file-upload" type="file" className="hidden"
        accept=".csv,.tsv,text/csv,text/tab-separated-values"
        onChange={(e)=>{const f=e.target.files?.[0]; if (f) onPickFile(f);}}
      />

      <MonthSelect
        label="From month"
        value={from}
        onChange={handleFromChange}
        months={months}
        max={to || undefined}   // disallow selecting after current 'to'
      />
      <span className="text-neutral-500">to</span>
      <MonthSelect
        label="To month"
        value={to}
        onChange={handleToChange}
        months={months}
        min={from || undefined} // disallow selecting before current 'from'
      />

      <input
        type="text"
        placeholder="Search description…"
        value={q}
        onChange={(e)=>setQ(e.target.value)}
        className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1.5 text-sm 
                   min-w-[220px] hover:border-neutral-500 focus:border-emerald-400 
                   focus:outline-none focus:ring-2 focus:ring-emerald-400/30 text-white"
      />
    </div>
  );
}
