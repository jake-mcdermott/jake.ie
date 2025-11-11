"use client";
import "@/components/statements/chartSetup";
import { Line } from "react-chartjs-2";
import { useMemo } from "react";

export default function BalanceLine({
  labels,
  values,
}: {
  labels: string[];
  values: number[];
}) {
  const { min, max } = useMemo(() => {
    if (!values?.length) return { min: 0, max: 0 };
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const pad = Math.max(1, (maxV - minV) * 0.08); // breathing room
    return { min: minV - pad, max: maxV + pad };
  }, [values]);

  const data = {
    labels,
    datasets: [
      {
        label: "Balance",
        data: values,
        borderWidth: 2,
        tension: 0.35,
        pointRadius: 0,
        pointHitRadius: 12,
        pointHoverRadius: 4,
        clip: 20,
        // Gradient stroke + area fill
        borderColor: (ctx: any) => {
          const { ctx: c, chartArea } = ctx.chart;
          if (!chartArea) return "#60a5fa";
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, "rgba(96,165,250,1)");   // sky-400
          g.addColorStop(1, "rgba(96,165,250,0.35)");
          return g;
        },
        backgroundColor: (ctx: any) => {
          const { ctx: c, chartArea } = ctx.chart;
          if (!chartArea) return "rgba(96,165,250,0.12)";
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, "rgba(96,165,250,0.22)");
          g.addColorStop(1, "rgba(96,165,250,0.02)");
          return g;
        },
        fill: "start",
      },
    ],
  };

  return (
    <div className="bg-neutral-900/90 rounded-2xl p-4 md:p-5 border border-white/10 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.6)]">
      <div className="text-sm text-neutral-300 mb-2">Balance over time</div>
      <div className="h-60 md:h-72">
        <Line
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 600, easing: "easeOutQuart" },
            interaction: { mode: "index", intersect: false },
            plugins: {
              legend: { display: false },
              decimation: { enabled: true },
              tooltip: {
                backgroundColor: "#0b1220",
                borderColor: "rgba(255,255,255,0.08)",
                borderWidth: 1,
                padding: 10,
                displayColors: false,
                titleColor: "#9ca3af",
                bodyColor: "#e5e7eb",
                callbacks: {
                  label: (c) => `€${Number(c.parsed.y).toLocaleString("en-IE", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`,
                },
              },
            },
            scales: {
              x: {
                grid: {
                  color: "rgba(255,255,255,0.06)",
                },
                ticks: {
                  color: "#bdbdbd",
                  maxTicksLimit: 6,
                  autoSkip: true,
                  padding: 8,
                },
              },
              y: {
                suggestedMin: min,
                suggestedMax: max,
                grid: {
                  color: "rgba(255,255,255,0.06)",
                },
                ticks: {
                  color: "#bdbdbd",
                  padding: 8,
                  callback: (v: number | string) =>
                    `€${Number(v).toLocaleString("en-IE", { maximumFractionDigits: 0 })}`,
                },
              },
            },
            elements: {
              line: { borderCapStyle: "round", borderJoinStyle: "round" },
              point: { radius: 0 },
            },
          }}
        />
      </div>
    </div>
  );
}
