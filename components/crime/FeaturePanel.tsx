"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Feature } from "./Types";
import { TrendInline, ChangeChip } from "./PanelShared";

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

const fmtPctChip = (value: number | null): React.ReactNode => <TrendInline value={value} />;

/* ---------- UI atoms ---------- */

const Pill: React.FC<{ children: React.ReactNode; highlight?: "gold"|"silver"|"bronze" }> = ({ children, highlight }) => {
  const base = "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs";
  const tone =
    highlight === "gold"   ? "bg-yellow-500/10 text-yellow-300" :
    highlight === "silver" ? "bg-zinc-500/10 text-[var(--text-secondary)]"   :
    highlight === "bronze" ? "bg-amber-700/15 text-amber-300" : "bg-[var(--control-bg)] text-[var(--text-secondary)]";
  return <span className={`${base} ${tone}`}>{children}</span>;
};

const rankPill = (r: RankInfo) => {
  if (!r.total || r.rank <= 0) return <span className="text-[var(--text-muted)] text-xs">No rank</span>;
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

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "tween", duration: 0.22 }}
      className="h-full w-full bg-[var(--surface)] text-[var(--text-primary)] border-l border-[var(--border)] flex flex-col overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Feature details"
    >
      {/* header (fixed) */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold truncate">{feature.properties.sub_dstric}</h2>
          <div className="text-[11px] text-[var(--text-muted)]">{feature.properties.county_1}</div>
        </div>
        <button
          onClick={onClose}
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] px-2 py-1 rounded hover:bg-[var(--hover-overlay)] cursor-pointer"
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
            <div className="text-[11px] text-[var(--text-muted)]">Population</div>
            <div className="text-base font-semibold">{pop ? pop.toLocaleString() : "—"}</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Per 1,000 ({selectedYear})</div>
            <div className="text-base font-semibold">{perCapita ? perCapita.toFixed(2) : "—"}</div>
          </div>
        </div>

        {/* ranks */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">County rank</span>
            {rankPill(countyRank)}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">National rank</span>
            {rankPill(nationalRank)}
          </div>
        </div>

        {/* trend vs earlier years (overall) */}
        <div className="space-y-2">
          <div className="text-[var(--text-secondary)] font-medium">Trend</div>
          <div className="flex flex-wrap gap-2">
            <ChangeChip label="Since 2014 (total)" value={totalΔ2014} />
            <ChangeChip label="Since 2019 (total)" value={totalΔ2019} />
          </div>
        </div>

        {/* table (styled like County panel) */}
        <div className="bg-[var(--surface-alt)] rounded-md">
          <div className="px-3 py-2 border-b border-[var(--border)] text-sm text-[var(--text-secondary)]">
            Offence breakdown ({selectedYear})
          </div>

          {crimes.length ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[560px]">
                  <thead className="text-xs uppercase text-[var(--text-muted)] border-b border-[var(--border)]">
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
                          className="border-b border-[var(--border-subtle)] hover:bg-[var(--surface-alt)]"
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

                  <tfoot className="border-t-2 border-[var(--control-border)]">
                    <tr className="bg-[var(--surface)]">
                      <td className="px-3 py-3 text-xs uppercase tracking-wide text-[var(--text-muted)]">
                        Total
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-lg text-[var(--text-primary)]">
                        {total.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {fmtPctChip(total2014 === 0 ? null : totalΔ2014)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {fmtPctChip(total2019 === 0 ? null : totalΔ2019)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          ) : (
            <div className="px-3 py-3 text-[var(--text-muted)]">No data for {selectedYear}.</div>
          )}
        </div>
      </div>

      {/* footnote (pinned) */}
      <div className="px-4 py-3 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)]">
        Spot an issue with this data? Email{" "}
        <a
          href="mailto:mail@jake.ie"
          className="text-[var(--accent-light)] hover:underline cursor-pointer"
        >
          mail@jake.ie
        </a>
        .
      </div>
    </motion.div>
  );
};

export default FeaturePanel;
