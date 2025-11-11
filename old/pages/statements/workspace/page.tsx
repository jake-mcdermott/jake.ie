// File: /app/statements/upload/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import StatementWizard from "../../../components/statements/workspace/StatementWizard"; // adjust if you use /workspace/
import type { Statement, Transaction } from "../../../components/statements/workspace/types";

// ⬇️ hook up your existing components
import TransactionsTable from "../../../components/statements/ui/TransactionsTable"; // expects { transactions: Transaction[] }
import IncomeOutgoChart from "../../../components/statements/ui/charts/IncomeOutgoChart";       // expects { labels: string[], income: number[], outgo: number[] }
import BalanceLine from "../../../components/statements/ui/charts/BalanceLine";                 // expects { labels: string[], values: number[] }

type DateFilter = "ALL" | "YTD" | "LAST_90";

export default function Page() {
  const [statements, setStatements] = useState<Statement[]>([]);
  const [activeLabels, setActiveLabels] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<DateFilter>("ALL");

  // all txs
  const transactions: Transaction[] = useMemo(
    () => statements.flatMap((s) => s.transactions),
    [statements]
  );

  // label options from submitted statements
  const labelOptions = useMemo(
    () => Array.from(new Set(statements.map((s) => s.label))).sort(),
    [statements]
  );

  // auto-select all labels when new statements arrive
  useEffect(() => {
    setActiveLabels(labelOptions);
  }, [labelOptions.length]); // len change => recompute selection

  // date range calc
  const now = new Date();
  const ytdStart = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  const last90 = new Date();
  last90.setDate(now.getDate() - 90);

  // filter txs by labels + date window
  const filtered: Transaction[] = useMemo(() => {
    const labels = new Set(activeLabels);
    const start =
      dateFilter === "YTD" ? ytdStart :
      dateFilter === "LAST_90" ? last90 : null;

    return transactions.filter(t => {
      if (!labels.has(t.accountLabel)) return false;
      if (start && t.date < start) return false;
      return true;
    });
  }, [transactions, activeLabels, dateFilter]);

  // KPIs
  const kpis = useMemo(() => {
    let income = 0, outgo = 0;
    for (const t of filtered) {
      income += t.credit || 0;
      outgo  += t.debit  || 0;
    }
    return {
      income,
      outgo,
      net: income - outgo,
      count: filtered.length,
    };
  }, [filtered]);

  // monthly summary for charts
  const monthly = useMemo(() => summarizeMonthly(filtered), [filtered]);

  // top merchants (outgoing)
  const topOut = useMemo(() => topPayees(filtered, 8), [filtered]);

  // small helper for date display (avoid UTC shift)
  const fmt = (d: Date) => d.toLocaleDateString("en-IE", { year: "numeric", month: "2-digit", day: "2-digit" });

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Upload wizard */}
      <StatementWizard onSaved={(st) => setStatements((prev) => [...prev, st])} />

      {/* Filters row */}
      {statements.length > 0 && (
        <div className="bg-neutral-900 border border-white/10 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-400 mr-1">Labels</span>
            <button
              className="text-xs px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-white"
              onClick={() => setActiveLabels(labelOptions)}
            >
              All
            </button>
            <button
              className="text-xs px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-white"
              onClick={() => setActiveLabels([])}
            >
              None
            </button>
            {labelOptions.map((l) => {
              const active = activeLabels.includes(l);
              return (
                <button
                  key={l}
                  onClick={() =>
                    setActiveLabels((prev) =>
                      prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]
                    )
                  }
                  className={`text-xs px-2 py-1 rounded-full border ${
                    active
                      ? "bg-sky-600/30 border-sky-500 text-sky-200"
                      : "bg-neutral-800 border-white/10 text-neutral-200 hover:bg-neutral-700"
                  }`}
                >
                  {l}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400 mr-1">Date</span>
            {(["ALL", "YTD", "LAST_90"] as DateFilter[]).map((opt) => {
              const active = dateFilter === opt;
              const label = opt === "ALL" ? "All time" : opt === "YTD" ? "YTD" : "Last 90 days";
              return (
                <button
                  key={opt}
                  onClick={() => setDateFilter(opt)}
                  className={`text-xs px-2 py-1 rounded border ${
                    active
                      ? "bg-sky-600/30 border-sky-500 text-sky-200"
                      : "bg-neutral-800 border-white/10 text-neutral-200 hover:bg-neutral-700"
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <span className="ml-auto text-xs text-neutral-500">
              {dateFilter === "ALL"
                ? `Showing all ${kpis.count.toLocaleString()}`
                : `From ${fmt(dateFilter === "YTD" ? ytdStart : last90)} – ${fmt(new Date())} · ${kpis.count.toLocaleString()} tx`}
            </span>
          </div>
        </div>
      )}

      {/* KPI tiles */}
      {statements.length > 0 && (
        <div className="grid sm:grid-cols-3 gap-3">
          <KpiCard title="Money In" value={kpis.income} tone="in" />
          <KpiCard title="Money Out" value={kpis.outgo} tone="out" />
          <KpiCard title="Net" value={kpis.net} tone={kpis.net >= 0 ? "in" : "out"} />
        </div>
      )}

      {/* Charts */}
      {monthly.labels.length > 0 && (
        <>
          <div className="bg-neutral-900 border border-white/10 rounded-xl p-4">
            <div className="text-sm text-neutral-300 mb-2">Income vs Outgo (monthly)</div>
            <IncomeOutgoChart labels={monthly.labels} income={monthly.income} outgo={monthly.outgo} />
          </div>

          <div className="bg-neutral-900 border border-white/10 rounded-xl p-4">
            <div className="text-sm text-neutral-300 mb-2">Net cumulative</div>
            <BalanceLine labels={monthly.labels} values={monthly.netCumulative} />
          </div>
        </>
      )}

      {/* Top payees (spend) */}
      {topOut.labels.length > 0 && (
        <div className="bg-neutral-900 border border-white/10 rounded-xl p-4">
          <div className="text-sm text-neutral-300 mb-3">Top spenders</div>
          <ul className="grid md:grid-cols-2 gap-2">
            {topOut.labels.map((name, i) => (
              <li key={name} className="flex items-center justify-between text-sm">
                <span className="text-neutral-200">{name}</span>
                <span className="text-rose-300">€{topOut.values[i].toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Table */}
      {filtered.length > 0 && (
        <div className="bg-neutral-900 border border-white/10 rounded-xl p-2">
            <TransactionsTable rows={filtered} />
        </div>
      )}

      {/* Empty state */}
      {statements.length === 0 && (
        <div className="text-center text-neutral-400 text-sm">
          Upload a statement to see insights here.
        </div>
      )}
    </div>
  );
}

/** ---------- helpers ---------- **/

function summarizeMonthly(txs: Transaction[]) {
  const map: Record<string, { income: number; outgo: number; net: number }> = {};
  for (const t of txs) {
    // YYYY-MM without UTC shift
    const y = t.date.getFullYear();
    const m = String(t.date.getMonth() + 1).padStart(2, "0");
    const key = `${y}-${m}`;

    map[key] ??= { income: 0, outgo: 0, net: 0 };
    map[key].income += t.credit || 0;
    map[key].outgo  += t.debit  || 0;
    map[key].net    += (t.credit || 0) - (t.debit || 0);
  }
  const labels = Object.keys(map).sort();
  const income = labels.map((k) => map[k].income);
  const outgo  = labels.map((k) => map[k].outgo);
  const net    = labels.map((k) => map[k].net);
  const netCumulative = net.reduce<number[]>((acc, n, i) => {
    acc.push((acc[i - 1] ?? 0) + n);
    return acc;
  }, []);
  return { labels, income, outgo, net, netCumulative };
}

function topPayees(txs: Transaction[], limit = 8) {
  const map: Record<string, number> = {};
  for (const t of txs) {
    if (!t.debit) continue; // only outgo
    const key = normalizePayee(t.description);
    map[key] = (map[key] || 0) + t.debit;
  }
  const entries = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, limit);
  return { labels: entries.map(([k]) => k), values: entries.map(([, v]) => v) };
}

function normalizePayee(desc: string) {
  // trim noise like card suffixes, refs, repeated spaces
  return desc
    .replace(/\*\*?\d{2,4}\*?/g, "")     // ****1234
    .replace(/\s{2,}/g, " ")
    .replace(/(pos|card|vdp|dd|sepa|visa|mc)\b/gi, "")
    .trim();
}

function KpiCard({ title, value, tone }: { title: string; value: number; tone: "in" | "out" }) {
  const cls =
    tone === "in"
      ? "text-emerald-300"
      : "text-rose-300";
  return (
    <div className="bg-neutral-900 border border-white/10 rounded-xl p-4">
      <div className="text-xs text-neutral-400">{title}</div>
      <div className={`text-xl mt-1 ${cls}`}>€{Math.round(value).toLocaleString("en-IE")}</div>
    </div>
  );
}
