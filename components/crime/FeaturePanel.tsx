"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Feature } from "./Types";

interface Props {
  feature: Feature;
  selectedYear: number;
  onClose: () => void;
  allFeaturesInCounty?: Feature[];
  allFeaturesNational?: Feature[];
}

/* ---------- helpers ---------- */

const getCrimeTotal = (feature: Feature, year: number): number => {
  const crimes = feature.properties.CRIMES || [];
  return crimes.reduce((sum, entry) => {
    if (entry.year !== String(year)) return sum;
    return sum + (typeof entry.value === "number" ? entry.value : 0);
  }, 0);
};

const getPerCapita = (feature: Feature, year: number): number => {
  const pop = feature.properties.pop_by_sub || 0;
  const total = getCrimeTotal(feature, year);
  return pop > 0 ? (total / pop) * 1000 : 0;
};

const pctChange = (from: number | null | undefined, to: number | null | undefined): number | null => {
  if (from === null || from === undefined || to === null || to === undefined) return null;
  if (from === 0) return null; // avoid div-by-zero / undefined %
  return ((to - from) / from) * 100;
};

const ordinal = (n: number) => {
  const s = ["th","st","nd","rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const medalFor = (rank: number) =>
  rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : undefined;

type RankInfo = { rank: number; total: number; medal?: string; rate?: number };

const rankWithin = (curr: Feature, group: Feature[], year: number): RankInfo => {
  const table = group
    .map(f => ({ name: f.properties.sub_dstric, rate: getPerCapita(f, year) }))
    .filter(x => x.rate && x.rate > 0)
    .sort((a, b) => b.rate! - a.rate!);

  const idx = table.findIndex(x => x.name === curr.properties.sub_dstric);
  if (idx === -1) return { rank: 0, total: table.length };

  const rank = idx + 1;
  return { rank, total: table.length, medal: medalFor(rank), rate: table[idx].rate };
};

/* ----- per-offence delta helpers ----- */

type CrimeRow = { year: string; offence: string; value: number };

const getOffenceValue = (feature: Feature, offence: string, year: number): number | null => {
  const rows: CrimeRow[] = feature.properties.CRIMES || [];
  const hit = rows.find(r => r.offence === offence && r.year === String(year));
  return hit ? (typeof hit.value === "number" ? hit.value : null) : null;
};

const pctChangeOffence = (
  feature: Feature,
  offence: string,
  baseYear: number,
  toYear: number
): number | null => {
  if (toYear <= baseYear) return null;
  const from = getOffenceValue(feature, offence, baseYear);
  const to = getOffenceValue(feature, offence, toYear);
  return pctChange(from, to);
};

/* ---------- modern inline trend ---------- */

const TrendInline: React.FC<{ value: number | null }> = ({ value }) => {
  if (value === null || Number.isNaN(value)) {
    return <span className="text-zinc-400 whitespace-nowrap">—</span>;
  }

  const up = value > 0;
  const down = value < 0;
  const tone = up ? "text-red-300" : down ? "text-emerald-300" : "text-zinc-300";

  // Arrow icons: minimalist, stroke-current, 14px, vertically centered
  const ArrowUpRight = () => (
    <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
  const ArrowDownRight = () => (
    <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 7l10 10" />
      <path d="M9 17h8V9" />
    </svg>
  );
  const Dash = () => (
    <svg viewBox="0 0 24 24" className="h-[14px] w-[14px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 12h12" />
    </svg>
  );

  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap ${tone}`}>
      {up ? <ArrowUpRight /> : down ? <ArrowDownRight /> : <Dash />}
      <span>{Math.abs(value).toFixed(1)}%</span>
    </span>
  );
};

// Used in table cells
const fmtPctChip = (value: number | null): React.ReactNode => <TrendInline value={value} />;

/* ---------- UI atoms ---------- */

const Pill: React.FC<{ children: React.ReactNode; highlight?: "gold"|"silver"|"bronze" }> = ({ children, highlight }) => {
  const base = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs";
  const tone =
    highlight === "gold"   ? "bg-yellow-500/10 text-yellow-300" :
    highlight === "silver" ? "bg-zinc-500/10 text-zinc-200"   :
    highlight === "bronze" ? "bg-amber-700/15 text-amber-300" : "bg-zinc-800 text-zinc-200";
  return <span className={`${base} ${tone}`}>{children}</span>;
};

const rankPill = (r: RankInfo) => {
  if (!r.total || r.rank <= 0) return <span className="text-zinc-500 text-xs">No rank</span>;
  const h =
    r.rank === 1 ? "gold" :
    r.rank === 2 ? "silver" :
    r.rank === 3 ? "bronze" : undefined;

  return (
    <Pill highlight={h}>
      {r.medal && <span>{r.medal}</span>}
      <span className="font-semibold">{ordinal(r.rank)}</span>
      <span className="opacity-70">/ {r.total}</span>
    </Pill>
  );
};

/* ---------- Feature Panel ---------- */

const FeaturePanel: React.FC<Props> = ({
  feature,
  selectedYear,
  onClose,
  allFeaturesInCounty = [],
  allFeaturesNational = [],
}) => {
  const crimes = (feature.properties.CRIMES || []).filter(c => c.year === String(selectedYear));
  const total = getCrimeTotal(feature, selectedYear);
  const pop = feature.properties.pop_by_sub || 0;
  const perCapita = getPerCapita(feature, selectedYear);

  const countyRank = rankWithin(feature, allFeaturesInCounty, selectedYear);
  const nationalRank = rankWithin(feature, allFeaturesNational, selectedYear);

  // Overall trend vs 2014 / 2019
  const total2014 = getCrimeTotal(feature, 2014);
  const total2019 = getCrimeTotal(feature, 2019);
  const totalΔ2014 = selectedYear > 2014 ? pctChange(total2014, total) : null;
  const totalΔ2019 = selectedYear > 2019 ? pctChange(total2019, total) : null;

  // Header change chips re-using TrendInline but inside a soft pill
  const ChangeChip: React.FC<{ label: string; value: number | null }> = ({ label, value }) => {
    const neutral = value === null || Number.isNaN(value);
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${
        neutral
          ? "bg-zinc-800 text-zinc-300 border-zinc-700"
          : (value! > 0
              ? "bg-red-500/10 text-red-300 border-red-500/20"
              : "bg-emerald-500/10 text-emerald-300 border-emerald-500/20")
      }`}>
        <span className="opacity-80">{label}:</span>
        {neutral ? <span className="text-zinc-400 whitespace-nowrap">—</span> : <TrendInline value={value} />}
      </span>
    );
  };

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "tween", duration: 0.22 }}
      className="h-full w-full bg-zinc-950 text-white border-l border-zinc-800 flex flex-col overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Feature details"
    >
      {/* header (fixed) */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold truncate">{feature.properties.sub_dstric}</h2>
          <div className="text-[11px] text-zinc-400">{feature.properties.county_1}</div>
        </div>
        <button
          onClick={onClose}
          className="text-zinc-400 hover:text-white px-2 py-1 rounded hover:bg-white/5 cursor-pointer"
          aria-label="Close panel"
        >
          ✕
        </button>
      </div>

      {/* body (scrollable) */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 space-y-5 text-[13px]">
        {/* small stats */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[11px] text-zinc-400">Population</div>
            <div className="text-base font-semibold">{pop ? pop.toLocaleString() : "—"}</div>
          </div>
          <div>
            <div className="text-[11px] text-zinc-400">Per 1,000 ({selectedYear})</div>
            <div className="text-base font-semibold">{perCapita ? perCapita.toFixed(2) : "—"}</div>
          </div>
        </div>

        {/* ranks */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-zinc-200">County rank</span>
            {rankPill(countyRank)}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-200">National rank</span>
            {rankPill(nationalRank)}
          </div>
        </div>

        {/* trend vs earlier years (overall) */}
        <div className="space-y-2">
          <div className="text-zinc-300 font-medium">Trend</div>
          <div className="flex flex-wrap gap-2">
            <ChangeChip label="Since 2014 (total)" value={totalΔ2014} />
            <ChangeChip label="Since 2019 (total)" value={totalΔ2019} />
          </div>
        </div>

        {/* table (styled like County panel) */}
        <div className="bg-zinc-900/40 rounded-md">
          <div className="px-3 py-2 border-b border-zinc-800 text-sm text-zinc-300">
            Offence breakdown ({selectedYear})
          </div>

          {crimes.length ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[560px]">
                  <thead className="text-xs uppercase text-zinc-400 border-b border-zinc-800">
                    <tr>
                      <th className="text-left font-medium px-3 py-2">Offence</th>
                      <th className="text-right font-medium px-3 py-2">Incidents</th>
                      <th className="text-right font-medium px-3 py-2">% vs 2014</th>
                      <th className="text-right font-medium px-3 py-2">% vs 2019</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...crimes].sort((a, b) => b.value - a.value).map((c, i) => {
                      const d2014 = selectedYear > 2014 ? pctChangeOffence(feature, c.offence, 2014, selectedYear) : null;
                      const d2019 = selectedYear > 2019 ? pctChangeOffence(feature, c.offence, 2019, selectedYear) : null;

                      return (
                        <tr
                          key={`${c.offence}-${i}`}
                          className="border-b border-zinc-900/60 hover:bg-zinc-900/40"
                        >
                          <td className="py-1.5 pr-3 align-top">
                            {/* 2-line clamp with responsive width; full text in tooltip */}
                            <div
                              className="
                                whitespace-normal
                                overflow-hidden
                                [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]
                                max-w-[260px] sm:max-w-[320px] md:max-w-[420px] lg:max-w-[520px]
                                leading-snug
                              "
                              title={c.offence}
                            >
                              {c.offence}
                            </div>
                          </td>

                          <td className="py-1.5 pr-3 text-right tabular-nums">
                            {c.value.toLocaleString()}
                          </td>
                          <td className="py-1.5 pr-3 text-right">{fmtPctChip(d2014)}</td>
                          <td className="py-1.5 text-right">{fmtPctChip(d2019)}</td>
                        </tr>
                      );
                    })}
                  </tbody>

                  <tfoot className="border-t border-zinc-800">
                    <tr>
                      <td className="pt-2 px-3 text-zinc-300">Total</td>
                      <td className="pt-2 px-3 text-right font-semibold tabular-nums">
                        {total.toLocaleString()}
                      </td>
                      <td className="pt-2 px-3 text-right">
                        {fmtPctChip(total2014 === 0 ? null : totalΔ2014)}
                      </td>
                      <td className="pt-2 px-3 text-right">
                        {fmtPctChip(total2019 === 0 ? null : totalΔ2019)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* small note, same cadence as county */}
              <div className="px-3 py-2 text-[11px] text-zinc-500 border-t border-zinc-800">
                Subdivision totals are for the selected year. Percentage change compares {selectedYear} to the year shown.
              </div>
            </>
          ) : (
            <div className="px-3 py-3 text-zinc-500">No data for {selectedYear}.</div>
          )}
        </div>
      </div>

      {/* footnote (pinned) */}
      <div className="px-4 py-3 border-t border-zinc-800 text-[11px] text-zinc-500">
        Spot an issue with this data? Email{" "}
        <a
          href="mailto:mail@jake.ie"
          className="text-blue-400 hover:underline cursor-pointer"
        >
          mail@jake.ie
        </a>
        .
      </div>
    </motion.div>
  );
};

export default FeaturePanel;
