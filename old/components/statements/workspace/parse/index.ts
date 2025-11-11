// File: /components/statements/parse/index.ts
import type { Bank, Transaction } from "../types";
import { parseAIB } from "./aib";
import { parsePTSB } from "./ptsb";

export function parseRows(bank: Bank, rows: any[], label: string): Transaction[] {
  switch (bank) {
    case "AIB":
      return parseAIB(rows, label);
    case "PTSB":
      return parsePTSB(rows, label);
    default:
      return [];
  }
}
