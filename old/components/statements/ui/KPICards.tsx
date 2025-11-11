"use client";
export default function KPICards({ kpis }: { kpis: {income:number; outgo:number; net:number; avgNet:number; savingsRate:number;} }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <Card label="Income"  value={`€${kpis.income.toLocaleString("en-IE",{maximumFractionDigits:0})}`} />
      <Card label="Outgo"   value={`€${kpis.outgo.toLocaleString("en-IE",{maximumFractionDigits:0})}`} />
      <div className="bg-neutral-900 rounded p-4">
        <div className="text-neutral-400 text-xs uppercase tracking-wide">Net</div>
        <div className={`text-xl font-semibold ${kpis.net>=0?"text-emerald-400":"text-rose-400"}`}>
          €{kpis.net.toLocaleString("en-IE",{maximumFractionDigits:0})}
        </div>
        <div className="text-xs text-neutral-500">Avg / month: €{kpis.avgNet.toFixed(0)}</div>
      </div>
      <Card label="Savings rate" value={`${kpis.savingsRate.toFixed(1)}%`} />
    </div>
  );
}
function Card({label, value}:{label:string; value:string}) {
  return (
    <div className="bg-neutral-900 rounded p-4">
      <div className="text-neutral-400 text-xs uppercase tracking-wide">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}
