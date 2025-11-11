// utils/recurring.ts
import { monthKey } from "./parse";

export interface RecurringItem {
  key: string;              // normalised description
  label: string;
  monthsSeen: number;
  avgAmount: number;
  stdevAmount: number;
  lastDate: Date;
  typicalDom: number;       // day-of-month
}

const norm = (s: string) =>
  s.toLowerCase()
   .replace(/\s+/g, " ")
   .replace(/(pos|card|\*+|\d{2,}|ref[:\s]\w+)/g, "")
   .trim();

export function detectRecurring(
  tx: Array<{date: Date; description: string; debit: number; credit: number}>
): RecurringItem[] {
  const out = tx.filter(t => t.debit > 0);
  const groups = new Map<string, {dates: Date[]; amounts: number[]}>();

  for (const t of out) {
    const k = norm(t.description);
    const g = groups.get(k) ?? { dates: [], amounts: [] };
    g.dates.push(t.date); g.amounts.push(t.debit);
    groups.set(k, g);
  }

  const res: RecurringItem[] = [];
  for (const [k, g] of groups) {
    // unique months present
    const monthSet = new Set(g.dates.map(d => monthKey(d)));
    if (monthSet.size < 3) continue; // seen fewer than 3 months → skip

    const n = g.amounts.length;
    const avg = g.amounts.reduce((a,b)=>a+b,0)/n;
    const variance = g.amounts.reduce((a,b)=>a+(b-avg)**2,0)/n;
    const stdev = Math.sqrt(variance);

    // typical day-of-month (median)
    const doms = g.dates.map(d => d.getDate()).sort((a,b)=>a-b);
    const typicalDom = doms[Math.floor(doms.length/2)];

    const label = g.dates.length
    ? g.dates
        .map((d, idx) => ({ d, desc: out.filter(t => +t.date === +d)[0]?.description || "" }))
        .sort((a,b)=>+b.d-+a.d)[0]?.desc
    : k;

    // filter to “stable-ish” bills
    const stable = stdev/avg < 0.25; // <25% variance
    if (!stable) continue;

    const lastDate = g.dates.sort((a,b)=>+b-+a)[0];
    res.push({ key: k, label: label, monthsSeen: monthSet.size, avgAmount: Math.round(avg), stdevAmount: stdev, lastDate, typicalDom });
  }
  // most expensive first
  return res.sort((a,b)=>b.avgAmount-a.avgAmount);
}
