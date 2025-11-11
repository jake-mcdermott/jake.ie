// File: /components/statements/StatementWizard.tsx
"use client";
import React, { useRef, useState } from "react";
import type { Bank, Statement, Transaction } from "./types";
import BankChips from "./BankChips";
import { dedupe, uid } from "./utils";
import { parseRows } from "./parse";
import { fileToRows } from "./parseFile";

interface Props {
  onSaved?: (statement: Statement) => void; // optional callback after each submit
}

export default function StatementWizard({ onSaved }: Props) {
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
    try {
      const rows = await fileToRows(file);
      const effectiveLabel = (label || file.name.replace(/\.(csv|xlsx|xls|ods)$/i, "")).trim() || `${selectedBank} ${savedStatements.length + 1}`;
      const txs = parseRows(selectedBank, rows, effectiveLabel);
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
      onSaved?.(st);

      // reset form
      setLabel("");
      setSelectedBank(null);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      console.error(e);
      alert("Failed to parse file. Make sure it’s a valid CSV/XLSX/ODS export.");
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = selectedBank && file && !submitting;

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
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
          <div>
            <label className="block text-xs text-neutral-400 mb-2">Select bank</label>
            <BankChips value={selectedBank} onChange={setSelectedBank} />
          </div>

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

          <div>
            <label className="block text-xs text-neutral-400 mb-1">Upload file</label>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xlsx,.xls,.ods"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-neutral-300 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-neutral-800 file:text-white hover:file:bg-neutral-700"
            />
          </div>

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
            <span className="text-xs text-neutral-500">All parsing happens in your browser. Nothing is uploaded.</span>
          </div>
        </form>
      )}

      {/* Minimal list of saved items */}
      {savedStatements.length > 0 && (
        <div className="bg-neutral-900 border border-white/10 rounded-xl">
          <div className="px-4 py-3 border-b border-white/10 text-sm text-neutral-300">Submitted statements</div>
          <ul className="divide-y divide-white/10">
            {savedStatements.map((s) => (
              <li key={s.id} className="px-4 py-3 flex items-center gap-3">
                <span className="text-xs px-2 py-1 rounded-full bg-neutral-800 border border-white/10 text-white/90">{s.bank}</span>
                <span className="text-white text-sm font-medium">{s.label}</span>
                <span className="text-neutral-400 text-xs">{s.fileName}</span>
                <span className="ml-auto text-xs text-neutral-400">{s.transactions.length.toLocaleString()} tx</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
