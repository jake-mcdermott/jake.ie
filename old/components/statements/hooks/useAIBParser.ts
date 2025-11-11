"use client";
import { useCallback, useRef, useState } from "react";
import Papa from "papaparse";
import { Transaction } from "../types";
import { parseAmount, parseDDMMYYYY } from "../utils/parse";

export function useAIBParser() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement|null>(null);

  const parseFile = useCallback((file: File) => {
    setError("");
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.replace(/\s+/g," ").trim(),
      complete: (result) => {
        try {
          const rows = result.data as Record<string,string>[];
          const txns: Transaction[] = rows.map((row, idx) => {
            const date = parseDDMMYYYY(row["Posted Transactions Date"]) ?? new Date(NaN);
            return {
              account: row["Posted Account"] || "",
              date,
              description: [row["Description1"], row["Description2"], row["Description3"]].filter(Boolean).join(" ").trim(),
              debit:   parseAmount(row["Debit Amount"]),
              credit:  parseAmount(row["Credit Amount"]),
              balance: parseAmount(row["Balance"]),
              currency: (row["Posted Currency"] || "EUR").trim(),
            };
          });
          const withIdx = txns.map((t,i)=>({...t,_i:i}));
          const valid = withIdx.filter(t=>Number.isFinite(t.date.getTime()))
            .sort((a,b)=>a.date.getTime()-b.date.getTime() || a._i-b._i)
            .map(({_i, ...t})=>t);
          if (!valid.length) setError("No valid rows were parsed. Check the export format.");
          setTransactions(valid);
        } catch (e) {
          console.error(e);
          setError("Failed to parse file. Please check the format.");
          setTransactions([]);
        }
      },
      error: (e) => { console.error(e); setError("Failed to read file."); setTransactions([]); },
    });
  }, []);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) parseFile(f);
  }

  return { transactions, setTransactions, error, setError, parseFile, handleInputChange, fileInputRef };
}
