// File: /components/statements/parse/aib.ts
import type { Transaction } from "../types";
import { parseDateAny, parseNumber, uid } from "../utils";

export function parseAIB(rows: any[], label: string): Transaction[] {
  if (!rows.length) return [];
  const headers = Object.keys(rows[0]);
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const H = headers.map(norm);
  const idx = (like: string) => {
    const i = H.findIndex((h) => h.includes(like));
    return i >= 0 ? headers[i] : undefined;
  };
  const fDate = idx("transaction date") ?? idx("date");
  const fDesc = idx("description") ?? idx("narrative");
  const fDebit = idx("debit") ?? idx("debit amount");
  const fCredit = idx("credit") ?? idx("credit amount");
  const fBal = idx("balance");
  const fCurr = idx("currency");

  return rows.map((r) => {
    const debit = parseNumber(r[fDebit!]);
    const credit = parseNumber(r[fCredit!]);
    return {
      id: uid("tx"),
      bank: "AIB",
      accountLabel: label,
      date: parseDateAny(r[fDate!]),
      description: String(r[fDesc!] ?? ""),
      debit: Math.max(0, debit),
      credit: Math.max(0, credit),
      amount: Math.max(0, credit) - Math.max(0, debit),
      balance: fBal ? parseNumber(r[fBal]) : null,
      currency: fCurr ? String(r[fCurr]) : null,
      raw: r,
    } as Transaction;
  });
}
