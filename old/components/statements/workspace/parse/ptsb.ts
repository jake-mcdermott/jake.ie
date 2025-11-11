// /components/statements/parse/ptsb.ts
import type { Transaction } from "../types";
import { parseDateAny, parseNumber, uid } from "../utils";

// Normalise header text: remove punctuation/symbols, collapse spaces
const normKey = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();

export function parsePTSB(rows: any[], label: string): Transaction[] {
  if (!rows.length) return [];

  const headers = Object.keys(rows[0]);
  const normalized = headers.map(normKey);

  // Only use *distinctive* synonyms (NO plain "in"/"out")
  const DATE_KEYS    = ["date","value date","transaction date","posted transactions date"];
  const DESC_KEYS    = ["details","description","transaction details","narrative","memo"];
  const DEBIT_KEYS   = ["money out","debit amount","debit","withdrawal"];
  const CREDIT_KEYS  = ["money in","credit amount","credit","lodgement"];
  const BALANCE_KEYS = ["balance","running balance","balance eur","balance e"];
  const CURRENCY_KEYS= ["currency"];

  const findStrict = (keys: string[]) => {
    // Prefer phrase matches (e.g., "money in"); otherwise exact token match (e.g., "credit")
    for (let i = 0; i < headers.length; i++) {
      const nh = normalized[i];
      const tokens = new Set(nh.split(" ")); // tokenised header
      for (const key of keys) {
        if (key.includes(" ")) {
          if (nh.includes(key)) return headers[i];
        } else {
          if (tokens.has(key)) return headers[i];
        }
      }
    }
    return undefined;
  };

  const fDate   = findStrict(DATE_KEYS);
  const fDesc   = findStrict(DESC_KEYS);
  const fDebit  = findStrict(DEBIT_KEYS);
  const fCredit = findStrict(CREDIT_KEYS);
  const fAmount = findStrict(["amount"]); // sometimes a single signed Amount exists
  const fBal    = findStrict(BALANCE_KEYS);
  const fCurr   = findStrict(CURRENCY_KEYS);

  const isTxRow = (r: any) => {
    const hasDate = !!(fDate && String(r[fDate] ?? "").trim());
    const hasAmtLike =
      (fDebit  && String(r[fDebit]  ?? "").trim()) ||
      (fCredit && String(r[fCredit] ?? "").trim()) ||
      (fAmount && String(r[fAmount] ?? "").trim());
    const hasDesc = !!(fDesc && String(r[fDesc] ?? "").trim());
    return hasDate && (hasAmtLike || hasDesc);
  };

  return rows
    .filter(isTxRow)
    .map((r) => {
      // Raw numbers (handles "-" => 0)
      const outRaw = fDebit  ? parseNumber(r[fDebit])  : 0; // e.g., "Money Out (€)" may be negative
      const inRaw  = fCredit ? parseNumber(r[fCredit]) : 0; // e.g., "Money In (€)"

      // Make magnitudes positive regardless of signed convention
      const debit  = fDebit  && normKey(fDebit).includes("money out") ? Math.abs(outRaw) : Math.max(0, outRaw);
      const credit = fCredit && normKey(fCredit).includes("money in") ? Math.abs(inRaw)  : Math.max(0, inRaw);

      // Fallback: single signed Amount
      let d = debit, c = credit;
      if (!d && !c && fAmount) {
        const a = parseNumber(r[fAmount]);
        if (a < 0) d = Math.abs(a);
        else if (a > 0) c = a;
      }

      return {
        id: uid("tx"),
        bank: "PTSB",
        accountLabel: label,
        date: parseDateAny(r[fDate!]),
        description: String(fDesc ? r[fDesc] : "").trim(),
        debit: d,
        credit: c,
        amount: c - d,
        balance: fBal ? parseNumber(r[fBal]) : null,
        currency: fCurr ? String(r[fCurr]) : "EUR",
        raw: r,
      } as Transaction;
    });
}
