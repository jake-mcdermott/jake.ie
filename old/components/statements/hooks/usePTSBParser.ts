"use client";
import { useCallback, useState } from "react";
import * as XLSX from "xlsx";
import type { Transaction } from "../types";

export interface PTSBDetails {
  accountName?: string;
  iban?: string;
  availableFunds?: number | null;
  currentBalance?: number | null;
}

function parseMoney(v: any, opts: { abs?: boolean } = {}): number {
  const { abs = false } = opts;

  if (v == null || v === "" || v === "-" || v === "—") return 0;

  // If XLSX gives a number, use it directly
  if (typeof v === "number" && Number.isFinite(v)) {
    return abs ? Math.abs(v) : v;
  }

  // String cleaning: keep sign info (minus or parentheses), strip € / commas / NBSP
  let s = String(v).trim();

  // Detect negative via parentheses or any minus (ASCII '-' or Unicode '−')
  const hasParensNeg = /\(.*\)/.test(s);
  const hasMinus = /[-−]/.test(s);

  // Remove currency, commas, NBSP, spaces, plus, minus, and parentheses
  s = s.replace(/[€,\u00A0\s]/g, "")
       .replace(/[()+]/g, "")
       .replace(/[-−]/g, ""); // strip minus after capturing sign

  const n = Number(s);
  if (!Number.isFinite(n)) return 0;

  let val = n;
  if (hasParensNeg || hasMinus) val = -n;

  return abs ? Math.abs(val) : val;
}

function parseDDMMYYYY(s: string): Date | null {
  const m = s?.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = Number(m[1]), mo = Number(m[2]) - 1, y = Number(m[3]);
  const dt = new Date(y, mo, d);
  return isNaN(+dt) ? null : dt;
}

function toDate(v: any): Date | null {
  if (v instanceof Date) return v;
  if (typeof v === "number") {
    const o = XLSX.SSF.parse_date_code(v);
    if (!o) return null;
    return new Date(o.y, o.m - 1, o.d);
  }
  if (typeof v === "string") return parseDDMMYYYY(v);
  return null;
}

export function usePTSBParser() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [details, setDetails] = useState<PTSBDetails>({});
  const [error, setError] = useState<string>("");

  const parseFile = useCallback(async (file: File) => {
    setError("");
    setTransactions([]);
    setDetails({});

    try {
      const ab = await file.arrayBuffer();
      const wb = XLSX.read(ab, { type: "array", cellDates: true, cellText: false });

      // -------- 1) General details (any sheet, top ~40 rows)
      const det: PTSBDetails = {};
      for (const name of wb.SheetNames) {
        const ws = wb.Sheets[name];
        const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, raw: true, defval: "" }) as any[][];
        for (const r of rows.slice(0, 40)) {
          const line = r.map(c => String(c || "").trim()).join(" ");
          if (!det.accountName && /account\s*name/i.test(line)) det.accountName = (r[2] || r[1] || "").toString().trim();
          if (!det.iban && /iban/i.test(line)) {
            const hit = line.match(/[A-Z]{2}\d{2}[A-Z0-9]{1,30}/i);
            if (hit) det.iban = hit[0].toUpperCase();
          }
          if (det.availableFunds == null && /(available\s*(funds|balance))/i.test(line)) det.availableFunds = parseMoney(r[2] ?? r[1]);
          if (det.currentBalance == null && /current\s*balance/i.test(line)) det.currentBalance = parseMoney(r[2] ?? r[1]);
        }
      }
      setDetails(det);

      // -------- 2) Find the "Transactions List" area and the header row
      let body: any[][] | null = null;
      let headerRow: string[] = [];

      outer: for (const name of wb.SheetNames) {
        const ws = wb.Sheets[name];
        const rows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, raw: true, defval: "" }) as any[][];
        let start = rows.findIndex(r => r.join(" ").toLowerCase().includes("transactions") && r.join(" ").toLowerCase().includes("list"));
        if (start === -1) start = 0;

        const hdrIdx = rows.findIndex((r, i) => i >= start && r.some(c => !!String(c).trim()) && (
          r.some(c => /date/i.test(String(c))) &&
          r.some(c => /description/i.test(String(c))) &&
          (r.some(c => /(money\s*in|credit)/i.test(String(c)))) &&
          (r.some(c => /(money\s*out|debit)/i.test(String(c)))) &&
          r.some(c => /balance/i.test(String(c)))
        ));
        if (hdrIdx === -1) continue;

        headerRow = rows[hdrIdx].map(c => String(c || "").trim().toLowerCase());
        body = rows.slice(hdrIdx + 1);
        break outer;
      }

      if (!body) throw new Error("Couldn't locate the PTSB transactions table.");

      // Column indices (resilient to blank spacer columns)
      const idx = {
        date: headerRow.findIndex(h => /date/.test(h)),
        desc: headerRow.findIndex(h => /description/.test(h)),
        in  : headerRow.findIndex(h => /(money\s*in|credit)/.test(h)),
        out : headerRow.findIndex(h => /(money\s*out|debit)/.test(h)),
        bal : headerRow.findIndex(h => /balance/.test(h)),
      };
      if (idx.date < 0 || idx.desc < 0 || (idx.in < 0 && idx.out < 0) || idx.bal < 0) {
        throw new Error("Missing one or more required columns (Date, Description, Money In/Out, Balance).");
      }

      // -------- 3) Parse rows -> Transaction[]
      const txs: Transaction[] = [];
      let lastBal = 0;

      for (const row of body) {
        if (!row || row.every((c: any) => String(c).trim() === "")) continue;

        const dt = toDate(row[idx.date]);
        const desc = String(row[idx.desc] ?? "").trim();

        // stop at totals/closing lines
        const joined = row.map((c: any) => String(c).toLowerCase()).join(" ");
        if (!dt && /(opening|closing|total)/i.test(joined)) break;
        if (!dt && !desc) continue;
        if (!dt) continue; // require a date for a transaction entry

        const moneyIn  = parseMoney(row[idx.in],  { abs: true });   // >= 0
        const moneyOut = parseMoney(row[idx.out], { abs: true });   // >= 0
        const balNum   = parseMoney(row[idx.bal], { abs: false });  // keep sign

        const balance  = Number.isFinite(balNum) ? balNum : lastBal;

        const tx: Transaction = {
          account: (det.accountName || "PTSB"),
          date: dt,
          description: desc,
          debit: moneyOut,
          credit: moneyIn,
          balance,
          currency: "EUR",
        };

        lastBal = balance;
        txs.push(tx);
      }

      if (!txs.length) throw new Error("No transactions parsed. Check that the sheet uses the PTSB header row.");
      txs.sort((a, b) => +a.date - +b.date);
      setTransactions(txs);
    } catch (e: any) {
      setError(e?.message || "Failed to parse spreadsheet.");
    }
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) parseFile(f);
  }, [parseFile]);

  return { details, transactions, error, parseFile, handleInputChange };
}
