// File: /components/statements/utils.ts
export function uid(prefix = "id"): string {
    return `${prefix}_${Math.random().toString(36).slice(2)}_${Date.now()}`;
  }
  
  export function parseNumber(s: any): number {
    if (s == null) return 0;
    const str = String(s).replace(/€/g, "").replace(/,/g, "").trim();
    const neg = /^\(.*\)$/.test(str);
    const num = parseFloat(str.replace(/[()]/g, "")) || 0;
    return neg ? -num : num;
  }
  
  export function parseDateAny(s: any): Date {
    const str = String(s).trim();
  
    // Prefer dd/mm/yyyy
    const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (m) {
      const d = +m[1], mo = +m[2] - 1;
      let y = +m[3]; if (y < 100) y += 2000;
      // Set to noon local to avoid UTC -> previous-day issues when using toISOString()
      return new Date(y, mo, d, 12, 0, 0, 0);
    }
  
    // yyyy-mm-dd
    const m2 = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m2) return new Date(+m2[1], +m2[2] - 1, +m2[3], 12, 0, 0, 0);
  
    // Fallback: let JS try
    const iso = new Date(str);
    if (!isNaN(iso.getTime())) return iso;
  
    return new Date();
  }
    
  import type { Transaction } from "./types";
  export function dedupe(transactions: Transaction[]): Transaction[] {
    const seen = new Set<string>();
    const out: Transaction[] = [];
    for (const t of transactions) {
      const key = [t.accountLabel, t.date.toISOString().slice(0, 10), t.description.trim().toLowerCase(), t.amount.toFixed(2)].join("|");
      if (!seen.has(key)) {
        seen.add(key);
        out.push(t);
      }
    }
    return out;
  }
  