// File: /components/statements/types.ts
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
