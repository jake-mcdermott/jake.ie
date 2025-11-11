"use client";

import React, { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";

// -------------------------------------------------------------
// Types
// -------------------------------------------------------------
export type Bank = "AIB" | "PTSB";

export interface Transaction {
  id: string;
  bank: Bank;
  accountLabel: string; // user-defined label e.g. "Jake's AIB"
  date: Date;
  description: string;
  debit: number; // positive outflow
  credit: number; // positive inflow
  amount: number; // credit - debit
  balance?: number | null;
  currency?: string | null;
  raw?: Record<string, any>;
}

export interface Statement {
  id: string;
  bank: Bank;
  label: string;
  fileName: string;
  transactions: Transaction[];
}

// -------------------------------------------------------------
// Utils
// -------------------------------------------------------------
function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

function parseNumber(s: any): number {
  if (s == null) return 0;
  const str = String(s)
    .replace(/€/g, "")
    .replace(/,/g, "")
    .trim();
  const neg = /^\(.*\)$/.test(str);
  const num = parseFloat(str.replace(/[()]/g, "")) || 0;
  return neg ? -num : num;
}

function parseDateAny(s: any): Date {
  if (s instanceof Date) return s;
  const str = String(s).trim();
  const iso = new Date(str);
  if (!isNaN(iso.getTime())) return iso;
  const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) {
    const d = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10) - 1;
    let y = parseInt(m[3], 10);
    if (y < 100) y += 2000;
    const dt = new Date(y, mo, d);
    if (!isNaN(dt.getTime())) return dt;
  }
  const m2 = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m2) return new Date(parseInt(m2[1]), parseInt(m2[2]) - 1, parseInt(m2[3]));
  return new Date();
}

function dedupe(transactions: Transaction[]): Transaction[] {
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

// -------------------------------------------------------------
// Bank-specific parsers (AIB, PTSB)
// -------------------------------------------------------------
function parseAIB(rows: any[], label: string): Transaction[] {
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

function parsePTSB(rows: any[], label: string): Transaction[] {
  if (!rows.length) return [];
  const headers = Object.keys(rows[0]);
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const H = headers.map(norm);
  const idx = (like: string) => {
    const i = H.findIndex((h) => h.includes(like));
    return i >= 0 ? headers[i] : undefined;
  };

  const fDate = idx("date");
  const fDesc = idx("details") ?? idx("description");
  const fDebit = idx("debit amount") ?? idx("debit");
  const fCredit = idx("credit amount") ?? idx("credit");
  const fBal = idx("balance");
  const fCurr = idx("currency");

  return rows.map((r) => {
    const debit = parseNumber(r[fDebit!]);
    const credit = parseNumber(r[fCredit!]);
    return {
      id: uid("tx"),
      bank: "PTSB",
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

// -------------------------------------------------------------
// Minimal Wizard Page
// -------------------------------------------------------------
export default function StatementUploaderWizard() {
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [label, setLabel] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedStatements, setSavedStatements] = useState<Statement[]>([]);
  const [lastResult, setLastResult] = useState<{ label: string; bank: Bank; txCount: number } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBank || !file) return;
    setSubmitting(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const rows = (res.data as any[]).filter(Boolean);
        const effectiveLabel = (label || file.name.replace(/\.csv$/i, "")).trim() || `${selectedBank} ${savedStatements.length + 1}`;

        let txs: Transaction[] = [];
        if (selectedBank === "AIB") txs = parseAIB(rows, effectiveLabel);
        else if (selectedBank === "PTSB") txs = parsePTSB(rows, effectiveLabel);
        const deduped = dedupe(txs).sort((a, b) => a.date.getTime() - b.date.getTime());

        const st: Statement = {
          id: uid("st"),
          bank: selectedBank,
          label: effectiveLabel,
          fileName: file.name,
          transactions: deduped,
        };
        setSavedStatements((prev) => [...prev, st]);
        setLastResult({ label: effectiveLabel, bank: selectedBank, txCount: deduped.length });

        // reset form
        setLabel("");
        setSelectedBank(null);
        setFile(null);
        if (fileRef.current) fileRef.current.value = "";
        setSubmitting(false);
      },
      error: (e) => {
        console.error(e);
        alert("Failed to parse CSV. Check the file and try again.");
        setSubmitting(false);
      },
    });
  }

  const canSubmit = selectedBank && file && !submitting;

  return (
    <main className="mx-auto p-6 space-y-6">
      {/* Header / indicator */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl text-white">Get insights from a bank statement</h1>
        <div className="text-xs text-neutral-400">
          {savedStatements.length > 0 ? (
            <span>{savedStatements.length} submitted</span>
          ) : (
            <span>No statements yet</span>
          )}
        </div>
      </div>

      {/* Success state after a submit */}
      {lastResult && (
        <div className="bg-neutral-900 border border-white/10 rounded-xl p-4 flex items-center justify-between">
          <div className="text-sm text-neutral-200">
            <span className="mr-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-neutral-800 border border-white/10">{lastResult.bank}</span>
            <span className="font-medium">{lastResult.label}</span>
            <span className="text-neutral-400 ml-2">{lastResult.txCount.toLocaleString()} transactions found</span>
          </div>
          <button
            type="button"
            onClick={() => setLastResult(null)}
            className="text-xs bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 rounded-md"
          >
            Upload another
          </button>
        </div>
      )}

      {/* Form */}
      {!lastResult && (
        <form onSubmit={handleSubmit} className="bg-neutral-900 border border-white/10 rounded-xl p-4 space-y-4">
          {/* Bank selection */}
          <div>
            <label className="block text-xs text-neutral-400 mb-2">Select bank</label>
            <div className="flex gap-3">
              {(["AIB", "PTSB"] as Bank[]).map((b) => {
                const active = selectedBank === b;
                return (
                  <button
                    type="button"
                    key={b}
                    onClick={() => setSelectedBank(b)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
                      active
                        ? "bg-sky-600/30 border-sky-500 text-sky-200"
                        : "bg-neutral-800 border-white/10 text-neutral-200 hover:bg-neutral-700"
                    }`}
                  >
                    {/* Simple text-as-logo placeholder */}
                    <span className={`inline-flex items-center justify-center h-5 w-5 rounded-sm text-[10px] font-bold ${
                      b === "AIB" ? "bg-fuchsia-600" : "bg-orange-500"
                    }`}>{b[0]}</span>
                    {b}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Label */}
          <div>
            <label className="block text-xs text-neutral-400 mb-1">Name this statement</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Jake's AIB (Main), Niamh's PTSB"
              className="w-full bg-neutral-950 text-white rounded-lg border border-neutral-700 px-3 py-2 text-sm placeholder:text-neutral-500"
            />
          </div>

          {/* File */}
          <div>
            <label className="block text-xs text-neutral-400 mb-1">Upload CSV</label>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv,.xlsx,.xls,.ods"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-neutral-300 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-neutral-800 file:text-white hover:file:bg-neutral-700"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={!canSubmit}
              className={`px-4 py-2 rounded-lg text-sm text-white transition-colors ${
                canSubmit ? "bg-sky-600 hover:bg-sky-500" : "bg-neutral-700 cursor-not-allowed opacity-60"
              }`}
            >
              {submitting ? "Scanning…" : "Submit"}
            </button>
            <span className="text-xs text-neutral-500">We only parse in your browser. Nothing is uploaded.</span>
          </div>
        </form>
      )}
    </main>
  );
}
