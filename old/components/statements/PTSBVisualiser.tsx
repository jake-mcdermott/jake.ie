// /components/statements/PTSBVisualiser.tsx
"use client";
import React from "react";
import { usePTSBParser } from "./hooks/usePTSBParser";

import { filterTx, byMonthAgg, kpisFrom, categoryTotals } from "./utils/selectors";
import UploadCard from "./ui/UploadCard";
import ControlsBar from "./ui/ControlsBar";
import KPICards from "./ui/KPICards";
import IncomeOutgoChart from "./ui/charts/IncomeOutgoChart";
import CategoryDonut from "./ui/charts/CategoryDonut";
import BalanceLine from "./ui/charts/BalanceLine";
import TransactionsTable from "./ui/TransactionsTable";
import { detectRecurring } from "./utils/recurring";
import RecurringList from "./ui/RecurringList";

export default function PTSBVisualiser() {
  const { transactions, error, parseFile } = usePTSBParser();

  const [q, setQ] = React.useState("");
  const [from, setFrom] = React.useState("");       // YYYY-MM
  const [to, setTo] = React.useState("");           // YYYY-MM
  const [selectedMonth, setSelectedMonth] = React.useState("");

  const hasUploaded = transactions.length > 0;

  // Set defaults after first upload (same logic as AIB)
  React.useEffect(() => {
    if (!hasUploaded) return;
    const first = transactions[0].date;
    const last  = transactions[transactions.length - 1].date;
    const f = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`;
    const t = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, "0")}`;
    setFrom(v => v || f);
    setTo(v => v || t);
    setSelectedMonth(""); // default to "All months"
  }, [hasUploaded, transactions]);

  // Derived datasets (identical to AIB)
  const filtered = React.useMemo(
    () => filterTx(transactions, from, to, q),
    [transactions, from, to, q]
  );
  const byMonth  = React.useMemo(() => byMonthAgg(filtered), [filtered]);
  const kpis     = React.useMemo(() => kpisFrom(byMonth), [byMonth]);

  // Recurring detection (same component/logic)
  const recurring = React.useMemo(() => detectRecurring(filtered), [filtered]);

  // Charts data (same as AIB)
  const incomeLabels = byMonth.map(m => m.month);
  const incomeVals   = byMonth.map(m => m.income);
  const outgoVals    = byMonth.map(m => m.outgo);

  const { labels: donutLabels, values: donutValues } = React.useMemo(
    () => categoryTotals(filtered, selectedMonth),
    [filtered, selectedMonth]
  );

  const balanceLabels = filtered.map(t => t.date.toLocaleDateString("en-IE"));
  const balanceValues = filtered.map(t => t.balance);

  return (
    <div className="space-y-6">
      {!hasUploaded ? (
        <UploadCard
          onFile={parseFile}
          error={error}
          title="Upload your PTSB statement"
          buttonLabel="📂 Choose file"
          tip="Tip: Export from PTSB as Excel (XLSX) or ODS. CSV also works. All processing stays on-device."
          accept=".xlsx,.xls,.ods,.csv,.tsv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.oasis.opendocument.spreadsheet"
          inputId="ptsb-upload"
        />
      ) : (
        <>
          <ControlsBar
            from={from} to={to} q={q}
            setFrom={setFrom} setTo={setTo} setQ={setQ}
            onPickFile={parseFile}
          />
          {error && <div className="text-sm text-rose-400">{error}</div>}

          <KPICards kpis={kpis} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <IncomeOutgoChart labels={incomeLabels} income={incomeVals} outgo={outgoVals} />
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

          <RecurringList items={recurring} />

          <TransactionsTable rows={filtered} />
        </>
      )}
    </div>
  );
}
