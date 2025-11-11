"use client";
import "@/components/statements/chartSetup";
import { Bar } from "react-chartjs-2";

export default function IncomeOutgoChart({ labels, income, outgo }:{
  labels: string[]; income: number[]; outgo: number[];
}) {
  return (
    <div className="bg-neutral-900 rounded p-4">
      <div className="text-sm text-neutral-300 mb-2">Monthly income vs outgo</div>
      <Bar
        data={{
          labels,
          datasets: [
            { label: "Income", data: income, backgroundColor: "rgba(16,185,129,0.6)", borderColor: "rgba(16,185,129,1)", borderWidth: 1 },
            { label: "Outgo",  data: outgo.map(v=>-v), backgroundColor: "rgba(244,63,94,0.6)", borderColor: "rgba(244,63,94,1)", borderWidth: 1 },
          ],
        }}
        options={{
          responsive: true,
          plugins: { legend:{labels:{color:"#ddd"}}, tooltip:{callbacks:{label:(c)=>`${c.dataset.label}: €${Math.abs(Number(c.parsed.y)).toLocaleString("en-IE",{maximumFractionDigits:0})}`}} },
          scales: {
            x:{ stacked:true, grid:{color:"rgba(255,255,255,0.06)"}, ticks:{color:"#bbb"} },
            y:{ stacked:true, grid:{color:"rgba(255,255,255,0.06)"}, ticks:{color:"#bbb", callback:(v)=>`€${Number(v).toLocaleString("en-IE",{maximumFractionDigits:0})}`} },
          },
        }}
      />
    </div>
  );
}
