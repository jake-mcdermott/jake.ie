import { Transaction } from "../types";
import { monthKey, categorise } from "./parse";

export function filterTx(
  txns: Transaction[], from: string, to: string, q: string
) {
  const ql = q.toLowerCase();
  return txns.filter(t => {
    const mk = monthKey(t.date);
    if (from && mk < from) return false;
    if (to && mk > to) return false;
    if (q && !t.description.toLowerCase().includes(ql)) return false;
    return true;
  });
}

export function byMonthAgg(filtered: Transaction[]) {
  const map = new Map<string, { income: number; outgo: number; net: number }>();
  for (const t of filtered) {
    const k = monthKey(t.date);
    const m = map.get(k) || { income: 0, outgo: 0, net: 0 };
    m.income += t.credit || 0;
    m.outgo  += t.debit  || 0;
    m.net    += (t.credit || 0) - (t.debit || 0);
    map.set(k, m);
  }
  return Array.from(map.entries())
    .sort((a,b)=>a[0]<b[0]?-1:1)
    .map(([month, v]) => ({ month, ...v }));
}

export function kpisFrom(byMonth: {income:number; outgo:number; net:number}[]) {
  const income = byMonth.reduce((a,m)=>a+m.income,0);
  const outgo  = byMonth.reduce((a,m)=>a+m.outgo,0);
  const net = income - outgo;
  const months = Math.max(byMonth.length, 1);
  const savingsRate = income>0 ? (net/income)*100 : 0;
  return { income, outgo, net, avgNet: net/months, savingsRate };
}

export function categoryTotals(filtered: Transaction[], selectedMonth: string) {
  const map = new Map<string, number>();
  for (const t of filtered) {
    if (selectedMonth && monthKey(t.date) !== selectedMonth) continue;
    if (t.debit > 0) {
      const cat = categorise(t.description);
      if (cat === "Income") continue; // safety, though debits shouldn't be income
      map.set(cat, (map.get(cat) || 0) + t.debit);
    }
  }
  const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  return {
    labels: entries.map(([k]) => k),
    values: entries.map(([, v]) => v),
    totals: Object.fromEntries(entries),
  };
}
