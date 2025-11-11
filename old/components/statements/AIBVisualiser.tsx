// /components/statements/AIBVisualiser.tsx
"use client";
import React, { useMemo, useState } from "react";
import { useAIBParser } from "./hooks/useAIBParser";
import { filterTx, byMonthAgg, kpisFrom, categoryTotals } from "./utils/selectors";
import { monthKey } from "./utils/parse";
import UploadCard from "./ui/UploadCard";
import ControlsBar from "./ui/ControlsBar";
import KPICards from "./ui/KPICards";
import IncomeOutgoChart from "./ui/charts/IncomeOutgoChart";
import CategoryDonut from "./ui/charts/CategoryDonut";
import BalanceLine from "./ui/charts/BalanceLine";
import TransactionsTable from "./ui/TransactionsTable";
import { detectRecurring } from "./utils/recurring";
import RecurringList from "./ui/RecurringList";

export default function AIBVisualiser() {
  const { transactions, error, parseFile, handleInputChange } = useAIBParser();
  const [q, setQ] = useState(""); 
  const [from, setFrom] = useState(""); 
  const [to, setTo] = useState(""); 
  const [selectedMonth, setSelectedMonth] = useState("");

  const hasUploaded = transactions.length > 0;

  // Set defaults after first upload
  React.useEffect(() => {
    if (!hasUploaded) return;
    const first = transactions[0].date;
    const last  = transactions[transactions.length-1].date;
    const f = `${first.getFullYear()}-${String(first.getMonth()+1).padStart(2,"0")}`;
    const t = `${last.getFullYear()}-${String(last.getMonth()+1).padStart(2,"0")}`;
    setFrom((v)=> v || f);
    setTo((v)=> v || t);
    setSelectedMonth(""); // default to "All months"
  }, [hasUploaded, transactions]);

  const filtered = useMemo(()=>filterTx(transactions, from, to, q), [transactions, from, to, q]);
  const byMonth  = useMemo(()=>byMonthAgg(filtered), [filtered]);
  const kpis     = useMemo(()=>kpisFrom(byMonth), [byMonth]);

  const months = useMemo(()=>byMonth.map(m=>m.month), [byMonth]);

  // Detecting recurring transactions
  const recurring = useMemo(()=>detectRecurring(filtered), [filtered]);

  // Charts data
  const incomeLabels = byMonth.map(m=>m.month);
  const incomeVals   = byMonth.map(m=>m.income);
  const outgoVals    = byMonth.map(m=>m.outgo);

  const catMap = useMemo(()=>{
    const map = new Map<string, number>(), focus = selectedMonth;
    for (const t of filtered) {
      if (focus && monthKey(t.date) !== focus) continue;
      if (t.debit > 0) map.set(t.description, (map.get(t.description)||0)+t.debit);
    }
    // collapse by description already; your categoriser is in the table
    return map;
  }, [filtered, selectedMonth]);

  const { labels: donutLabels, values: donutValues } = React.useMemo(
    () => categoryTotals(filtered, selectedMonth),
    [filtered, selectedMonth]
  );

  function cmpMonth(a: string, b: string) {
    const [ay, am] = a.split("-").map(Number);
    const [by, bm] = b.split("-").map(Number);
    if (ay !== by) return ay - by;
    return (am || 0) - (bm || 0);
  }
  
  const allMonths = React.useMemo(() => {
    const set = new Set<string>();
    for (const t of transactions) set.add(monthKey(t.date));
    return Array.from(set).sort(cmpMonth);
  }, [transactions]);  
  
  const balanceLabels = filtered.map(t=>t.date.toLocaleDateString("en-IE"));
  const balanceValues = filtered.map(t=>t.balance);

  return (
    <div className="space-y-6">
      {!hasUploaded ? (
        <UploadCard onFile={parseFile} error={error}/>
      ) : (
        <>
<ControlsBar
  from={from}
  to={to}
  q={q}
  setFrom={setFrom}
  setTo={setTo}
  setQ={setQ}
  onPickFile={parseFile}
  months={allMonths}   // <-- use ALL months, not filtered months
/>
          {error && <div className="text-sm text-rose-400">{error}</div>}

          <KPICards kpis={kpis} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <IncomeOutgoChart labels={incomeLabels} income={incomeVals} outgo={outgoVals}/>
            </div>
            <CategoryDonut
              labels={donutLabels}
              values={donutValues}
              month={selectedMonth}
              onMonthChange={setSelectedMonth}
              monthOptions={incomeLabels}
            />
          </div>

          <BalanceLine labels={balanceLabels} values={balanceValues} />

          <RecurringList items={recurring}/>

          <TransactionsTable rows={filtered} />
        </>
      )}
    </div>
  );
}
