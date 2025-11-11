"use client";
import "@/components/statements/chartSetup";
import { Doughnut } from "react-chartjs-2";

export default function CategoryDonut({ labels, values, month, onMonthChange, monthOptions }:{
  labels: string[]; values: number[]; month: string; monthOptions: string[]; onMonthChange:(m:string)=>void;
}) {
  const colors = labels.map((_,i)=>`hsl(${210 + (i*20)%120} 80% 55%)`);
  return (
    <div className="bg-neutral-900 rounded p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-neutral-300">Spending by category</div>
        <select value={month} onChange={(e)=>onMonthChange(e.target.value)}
          className="bg-neutral-950 border border-neutral-700 rounded px-2 py-1 text-xs">
          <option value="">All months</option>
          {monthOptions.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <Doughnut data={{ labels, datasets:[{ label:"Spend", data: values, backgroundColor: colors, borderWidth:0 }] }}
        options={{ plugins:{ legend:{labels:{color:"#ddd", boxWidth:14}}, tooltip:{callbacks:{label:(c)=>`${c.label}: €${Number(c.parsed).toLocaleString("en-IE",{maximumFractionDigits:0})}`}} }}}/>
    </div>
  );
}
