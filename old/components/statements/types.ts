export interface Transaction {
    account: string;
    date: Date;
    description: string;
    debit: number;
    credit: number;
    balance: number;
    currency: string;
  }
