"use client";
import React from "react";
import { useAIBParser } from "./hooks/useAIBParser";
import { filterTx, byMonthAgg, kpisFrom, categoryTotals } from "./utils/selectors";
import ControlsBar from "./ui/ControlsBar";
import KPICards from "./ui/KPICards";
import IncomeOutgoChart from "./ui/charts/IncomeOutgoChart";
import CategoryDonut from "./ui/charts/CategoryDonut";
import BalanceLine from "./ui/charts/BalanceLine";
import TransactionsTable from "./ui/TransactionsTable";
import { detectRecurring } from "./utils/recurring";
import RecurringList from "./ui/RecurringList";

// Small, realistic AIB sample (headers AIB parsers usually expect)
const DEMO_AIB_CSV = [
  `"Posted Account","Posted Transactions Date","Description1","Description2","Description3","Debit Amount","Credit Amount","Balance","Posted Currency","Transaction Type"`,
  `"Current Account","01/06/2025","Salary","ACME LTD","","","2500.00","3500.00","EUR","CREDIT"`,
  `"Current Account","02/06/2025","SKLAVENITIS","","","23.40","","3476.60","EUR","DEBIT"`,
  `"Current Account","03/06/2025","Electric Ireland","Direct Debit","","118.32","","3358.28","EUR","DEBIT"`,
  `"Current Account","04/06/2025","Luas Top-Up","","","20.00","","3338.28","EUR","DEBIT"`,
  `"Current Account","05/06/2025","Tesco","","","34.81","","3303.47","EUR","DEBIT"`,
  `"Current Account","08/06/2025","Refund","Amazon","","","12.99","3316.46","EUR","CREDIT"`,
  `"Current Account","10/06/2025","Rent","","","1200.00","","2116.46","EUR","DEBIT"`,
  `"Current Account","12/06/2025","Gym Membership","","","39.99","","2076.47","EUR","DEBIT"`,
  `"Current Account","15/06/2025","Cafe","","","7.80","","2068.67","EUR","DEBIT"`,
  `"Current Account","20/06/2025","Irish Rail","","","16.50","","2052.17","EUR","DEBIT"`,
  `"Current Account","28/06/2025","Insurance","","","45.00","","2007.17","EUR","DEBIT"`,
  `"Current Account","01/07/2025","Salary","ACME LTD","","","2500.00","4507.17","EUR","CREDIT"`,
  `"Current Account","02/07/2025","AIB Card","Payment","","950.00","","3557.17","EUR","DEBIT"`,
  `"Current Account","03/07/2025","Vodafone","Direct Debit","","35.00","","3522.17","EUR","DEBIT"`,
  `"Current Account","05/07/2025","Lidl","","","28.60","","3493.57","EUR","DEBIT"`,
  `"Current Account","08/07/2025","Refund","Irish Rail","","","16.50","3510.07","EUR","CREDIT"`,
  `"Current Account","10/07/2025","Rent","","","1200.00","","2310.07","EUR","DEBIT"`,
  `"Current Account","15/07/2025","Starbucks","","","5.20","","2304.87","EUR","DEBIT"`,
  `"Current Account","20/07/2025","Flights","","","180.00","","2124.87","EUR","DEBIT"`,
  `"Current Account","25/07/2025","Amazon","","","42.99","","2081.88","EUR","DEBIT"`,
  `"Current Account","28/07/2025","Insurance","","","45.00","","2036.88","EUR","DEBIT"`,
  `"Current Account","01/08/2025","Salary","ACME LTD","","","2500.00","4536.88","EUR","CREDIT"`,
  `"Current Account","02/08/2025","SKLAVENITIS","","","19.31","","4517.57","EUR","DEBIT"`,
  `"Current Account","03/08/2025","Electric Ireland","Direct Debit","","121.10","","4396.47","EUR","DEBIT"`,
  `"Current Account","05/08/2025","Tesco","","","41.22","","4355.25","EUR","DEBIT"`,
  `"Current Account","10/08/2025","Rent","","","1200.00","","3155.25","EUR","DEBIT"`,
  `"Current Account","12/08/2025","Refund","Tesco","","","4.00","3159.25","EUR","CREDIT"`,
].join("\n");

export default function AIBDemoVisualiser() {
  const { transactions, error, parseFile } = useAIBParser();

  // Auto-load demo CSV on mount
  React.useEffect(() => {
    const blob = new Blob([DEMO_AIB_CSV], { type: "text/csv" });
    // File constructor is supported in modern browsers; falls back to Blob name if needed.
    const file = new File([blob], "aib-demo.csv", { type: "text/csv" });
    parseFile(file);
  }, [parseFile]);

  const [q, setQ] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [selectedMonth, setSelectedMonth] = React.useState("");

  const hasUploaded = transactions.length > 0;

  React.useEffect(() => {
    if (!hasUploaded) return;
    const first = transactions[0].date;
    const last = transactions[transactions.length - 1].date;
    const f = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`;
    const t = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, "0")}`;
    setFrom((v) => v || f);
    setTo((v) => v || t);
    setSelectedMonth(""); // default to "All months"
  }, [hasUploaded, transactions]);

  const filtered = React.useMemo(() => filterTx(transactions, from, to, q), [transactions, from, to, q]);
  const byMonth = React.useMemo(() => byMonthAgg(filtered), [filtered]);
  const kpis = React.useMemo(() => kpisFrom(byMonth), [byMonth]);
  const recurring = React.useMemo(() => detectRecurring(filtered), [filtered]);

  const incomeLabels = byMonth.map((m) => m.month);
  const incomeVals = byMonth.map((m) => m.income);
  const outgoVals = byMonth.map((m) => m.outgo);

  const { labels: donutLabels, values: donutValues } = React.useMemo(
    () => categoryTotals(filtered, selectedMonth),
    [filtered, selectedMonth]
  );

  const balanceLabels = filtered.map((t) => t.date.toLocaleDateString("en-IE"));
  const balanceValues = filtered.map((t) => t.balance);

  return (
    <div className="space-y-6">
      {/* Tiny banner so people know it's a demo */}
      <div className="rounded-lg border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-sm text-blue-200">
        You're viewing <span className="font-medium">demo data</span>. Upload your own CSV on the main page to use your real statements.
      </div>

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
    </div>
  );
}
