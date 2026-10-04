// Shared UI atoms for FeaturePanel and CountyPanel.
// Defined at module level so they are never recreated on render.
import React from "react";

const ArrowUpRight = () => (
  <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7" /><path d="M9 7h8v8" />
  </svg>
);

const ArrowDownRight = () => (
  <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 7l10 10" /><path d="M9 17h8V9" />
  </svg>
);

const Dash = () => (
  <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 12h12" />
  </svg>
);

export const TrendInline: React.FC<{ value: number | null }> = ({ value }) => {
  if (value === null || Number.isNaN(value)) {
    return <span className="text-[var(--text-muted)] whitespace-nowrap">—</span>;
  }
  const up = value > 0;
  const down = value < 0;
  const tone = up ? "text-red-300" : down ? "text-emerald-300" : "text-[var(--text-secondary)]";
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${tone}`}>
      {up ? <ArrowUpRight /> : down ? <ArrowDownRight /> : <Dash />}
      <span>{Math.abs(value).toFixed(1)}%</span>
    </span>
  );
};

export const ChangeChip: React.FC<{ label: string; value: number | null }> = ({ label, value }) => {
  const neutral = value === null || Number.isNaN(value);
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${
      neutral
        ? "bg-[var(--control-bg)] text-[var(--text-secondary)] border-[var(--control-border)]"
        : value! > 0
        ? "bg-red-500/10 text-red-300 border-red-500/20"
        : "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
    }`}>
      <span className="opacity-80">{label}:</span>
      {neutral ? <span className="text-[var(--text-muted)] whitespace-nowrap">—</span> : <TrendInline value={value} />}
    </span>
  );
};
