// components/crime/CountyPanel.tsx
"use client";

import React, { useMemo } from "react";
import type { Feature } from "./Types";
import { motion } from "framer-motion";
import { TrendInline, ChangeChip } from "./PanelShared";

/* ---------- props ---------- */
interface CountyPanelProps {
  county: string;
  featuresInCounty: Feature[];
  selectedYear: number;
  selectedCrimeType: string; // used for header context / optional highlight
  onClose: () => void;
}

/* ---------- helpers (mirror FeaturePanel) ---------- */

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

const getCrimeTotalForFeature = (feature: Feature, year: number): number => {
  const crimes = feature.properties.CRIMES || [];
  return crimes.reduce((acc, e) => {
    if (e.year !== String(year)) return acc;
    return acc + (typeof e.value === "number" ? e.value : 0);
  }, 0);
};

const getCountyTotalForYear = (features: Feature[], year: number): number =>
  sum(features.map((f) => getCrimeTotalForFeature(f, year)));

const getCountyPopulation = (features: Feature[]): number =>
  sum(features.map((f) => f.properties.pop_by_sub || 0));

const getCountyPerK = (features: Feature[], year: number): number => {
  const pop = getCountyPopulation(features);
  const tot = getCountyTotalForYear(features, year);
  return pop > 0 ? (tot / pop) * 1000 : 0;
};

const pctChange = (from: number | null | undefined, to: number | null | undefined): number | null => {
  if (from == null || to == null) return null;
  if (from === 0) return null;
  return ((to - from) / from) * 100;
};

type CrimeRowAgg = { offence: string; value: number; y2014: number; y2019: number };

const totalByOffenceAndYear = (features: Feature[], year: number, offence: string): number =>
  sum(
    features.map((f) => {
      const list = f.properties.CRIMES || [];
      return list.reduce((acc, e) => {
        if (e.year !== String(year) || e.offence !== offence) return acc;
        return acc + (typeof e.value === "number" ? e.value : 0);
      }, 0);
    })
  );

const fmtPctChip = (value: number | null): React.ReactNode => <TrendInline value={value} />;

/* ---------- component ---------- */

const CountyPanel: React.FC<CountyPanelProps> = ({
  county,
  featuresInCounty,
  selectedYear,
  selectedCrimeType,
  onClose,
}) => {
  /* --- county aggregates to mirror FeaturePanel’s stats & trend --- */
  const pop = useMemo(() => getCountyPopulation(featuresInCounty), [featuresInCounty]);
  const perK = useMemo(() => getCountyPerK(featuresInCounty, selectedYear), [featuresInCounty, selectedYear]);

  const countyTotalSel = useMemo(
    () => getCountyTotalForYear(featuresInCounty, selectedYear),
    [featuresInCounty, selectedYear]
  );
  const countyTotal2014 = useMemo(
    () => getCountyTotalForYear(featuresInCounty, 2014),
    [featuresInCounty]
  );
  const countyTotal2019 = useMemo(
    () => getCountyTotalForYear(featuresInCounty, 2019),
    [featuresInCounty]
  );

  const totalΔ2014 = selectedYear > 2014 ? pctChange(countyTotal2014, countyTotalSel) : null;
  const totalΔ2019 = selectedYear > 2019 ? pctChange(countyTotal2019, countyTotalSel) : null;

  /* --- offence breakdown identical to FeaturePanel’s table --- */
  const offenceRows: CrimeRowAgg[] = useMemo(() => {
    const set = new Set<string>();
    for (const f of featuresInCounty) {
      for (const e of f.properties.CRIMES || []) set.add(e.offence);
    }
    const offences = Array.from(set);
    const rows = offences.map<CrimeRowAgg>((off) => {
      const value = totalByOffenceAndYear(featuresInCounty, selectedYear, off);
      const y2014 = totalByOffenceAndYear(featuresInCounty, 2014, off);
      const y2019 = totalByOffenceAndYear(featuresInCounty, 2019, off);
      return { offence: off, value, y2014, y2019 };
    });
    rows.sort((a, b) => b.value - a.value);
    return rows;
  }, [featuresInCounty, selectedYear]);

  /* --- subdivision per-capita lists (added cards) --- */
  const { top5, bottom5 } = useMemo(() => {
    const rows = featuresInCounty
      .map((f) => {
        const t = getCrimeTotalForFeature(f, selectedYear);
        const p = f.properties.pop_by_sub || 0;
        return {
          name: f.properties.sub_dstric,
          perK: p > 0 ? (t / p) * 1000 : 0,
        };
      })
      .filter((r) => r.perK >= 0)
      .sort((a, b) => b.perK - a.perK);

    const top = rows.slice(0, 5);
    const bottom = rows.filter((r) => r.perK > 0).slice(-5);
    return { top5: top, bottom5: bottom };
  }, [featuresInCounty, selectedYear]);

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "tween", duration: 0.22 }}
      className="h-full w-full bg-[var(--surface)] text-[var(--text-primary)] border-l border-[var(--border)] flex flex-col overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="County details"
    >
      {/* header (identical style) */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold truncate">{county}</h2>
          <div className="text-[11px] text-[var(--text-muted)]">
            {selectedCrimeType === "All" ? "All crime types" : selectedCrimeType} · {selectedYear}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] px-2 py-1 rounded hover:bg-[var(--hover-overlay)] cursor-pointer"
          aria-label="Close panel"
        >
          ✕
        </button>
      </div>

      {/* body (scrollable, identical spacing) */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 space-y-5 text-[13px]">
        {/* small stats — match FeaturePanel: Population + Per-1k */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Population (sum)</div>
            <div className="text-base font-semibold">{pop ? pop.toLocaleString() : "—"}</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Per 1,000 ({selectedYear})</div>
            <div className="text-base font-semibold">{perK ? perK.toFixed(2) : "—"}</div>
          </div>
        </div>

        {/* Trend chips — identical look */}
        <div className="space-y-2">
          <div className="text-[var(--text-secondary)] font-medium">Trend</div>
          <div className="flex flex-wrap gap-2">
            <ChangeChip label="Since 2014 (total)" value={totalΔ2014} />
            <ChangeChip label="Since 2019 (total)" value={totalΔ2019} />
          </div>
        </div>

        {/* Offence breakdown (identical table block) */}
        <div className="bg-[var(--surface-alt)] rounded-md">
          <div className="px-3 py-2 border-b border-[var(--border)] text-sm text-[var(--text-secondary)]">
            Offence breakdown ({selectedYear})
          </div>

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
                {offenceRows.map((r) => {
                  const d2014 = pctChange(r.y2014, r.value);
                  const d2019 = pctChange(r.y2019, r.value);
                  const highlight = selectedCrimeType !== "All" && r.offence === selectedCrimeType;
                  return (
                    <tr
                      key={r.offence}
                      className={`border-b border-[var(--border-subtle)] hover:bg-[var(--surface-alt)] ${
                        highlight ? "bg-emerald-500/5" : ""
                      }`}
                    >
                      <td className="py-1.5 pr-3 align-top">
                        <div
                          className="
                            whitespace-normal
                            overflow-hidden
                            [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]
                            max-w-[260px] sm:max-w-[320px] md:max-w-[420px] lg:max-w-[520px]
                            leading-snug
                          "
                          title={r.offence}
                        >
                          {r.offence}
                        </div>
                      </td>
                      <td className="py-1.5 pr-3 text-right tabular-nums">
                        {r.value.toLocaleString()}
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
                    {countyTotalSel.toLocaleString()}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {fmtPctChip(countyTotal2014 === 0 ? null : totalΔ2014)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {fmtPctChip(countyTotal2019 === 0 ? null : totalΔ2019)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Extra cards ONLY for county: best & worst subdivisions (per-capita) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--surface-alt)] rounded-md">
            <div className="px-3 py-2 border-b border-[var(--border)] text-sm text-[var(--text-secondary)]">
              Highest per-capita subdivisions
            </div>
            <ul className="divide-y divide-[var(--border)]">
              {top5.map((r) => (
                <li key={`top-${r.name}`} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span className="truncate pr-2">{r.name}</span>
                  <span className="tabular-nums text-[var(--text-secondary)]">{r.perK.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[var(--surface-alt)] rounded-md">
            <div className="px-3 py-2 border-b border-[var(--border)] text-sm text-[var(--text-secondary)]">
              Lowest per-capita (non-zero)
            </div>
            <ul className="divide-y divide-[var(--border)]">
              {bottom5.map((r) => (
                <li key={`low-${r.name}`} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span className="truncate pr-2">{r.name}</span>
                  <span className="tabular-nums text-[var(--text-secondary)]">{r.perK.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* footer note (identical cadence) */}
      <div className="px-4 py-3 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)]">
        Per-capita = incidents per 1,000 residents. Subdivisions with zero population or zero incidents are included
        in totals but excluded from per-capita lists.
      </div>
    </motion.div>
  );
};

export default CountyPanel;
