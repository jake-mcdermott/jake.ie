// components/property-prices/HousingVsPopulationScatter.tsx
"use client";
import React, { useMemo } from "react";
import { Chart } from "react-chartjs-2";
import type { ChartData } from "chart.js";
import {
  Chart as ChartJS,
  ScatterController,
  LineController,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

ChartJS.register(
  ScatterController,
  LineController,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title
);

export type YoYPoint = { year: number; value: number };

function yearOverYearChange(series: YoYPoint[]): Map<number, number> {
  const map = new Map<number, number>();
  const sorted = [...series].sort((a, b) => a.year - b.year);
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1].value;
    const curr = sorted[i].value;
    if (Number.isFinite(prev) && Number.isFinite(curr) && prev !== 0) {
      map.set(sorted[i].year, ((curr / prev) - 1) * 100);
    }
  }
  return map;
}

function ols(points: { x: number; y: number }[]) {
  const n = points.length;
  if (!n) return { slope: 0, intercept: 0, r2: 0 };
  const sx = points.reduce((a, p) => a + p.x, 0);
  const sy = points.reduce((a, p) => a + p.y, 0);
  const sxx = points.reduce((a, p) => a + p.x * p.x, 0);
  const sxy = points.reduce((a, p) => a + p.x * p.y, 0);
  const syy = points.reduce((a, p) => a + p.y * p.y, 0);
  const denom = n * sxx - sx * sx;
  const slope = denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
  const intercept = (sy - slope * sx) / n;
  const ssTot = syy - (sy * sy) / n;
  const ssRes = points.reduce((a, p) => a + Math.pow(p.y - (slope * p.x + intercept), 2), 0);
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  return { slope, intercept, r2 };
}

export default function HousingVsPopulationScatter({
  population,
  dwellings,
  minYear = 2010,
  maxYear = 2024,
}: {
  population: YoYPoint[];
  dwellings: YoYPoint[];
  minYear?: number;
  maxYear?: number;
}) {
  // Build year list
  const years = useMemo(() => {
    const ys: number[] = [];
    for (let y = minYear; y <= maxYear; y++) ys.push(y);
    return ys;
  }, [minYear, maxYear]);

  // YoY maps
  const popYoY = useMemo(() => yearOverYearChange(population), [population]);
  const dwnYoY = useMemo(() => yearOverYearChange(dwellings), [dwellings]);

  // Points: x=dwellings YoY %, y=population YoY %
  const points = useMemo(() => {
    return years
      .map((y) => {
        const x = dwnYoY.get(y);
        const yv = popYoY.get(y);
        if (x == null || yv == null) return null;
        return { year: y, x, y: yv };
      })
      .filter(Boolean) as { year: number; x: number; y: number }[];
  }, [years, popYoY, dwnYoY]);

  // Color by year (blue→green)
  const colored = useMemo(() => {
    if (!points.length) return [];
    const y0 = points[0].year;
    const y1 = points.at(-1)!.year;
    const span = Math.max(1, y1 - y0);
    return points.map((pt) => {
      const t = (pt.year - y0) / span;
      const hue = 220 - 100 * t;
      return { ...pt, color: `hsl(${hue} 90% 60%)` };
    });
  }, [points]);

  // Axis ranges (auto with light padding)
  let minX = 0, maxX = 1, minY = 0, maxY = 1;
  if (colored.length) {
    const xs = colored.map((p) => p.x);
    const ys = colored.map((p) => p.y);
    const padX = (Math.max(...xs) - Math.min(...xs)) * 0.15 || 2.5;
    const padY = (Math.max(...ys) - Math.min(...ys)) * 0.15 || 2.5;
    minX = Math.floor((Math.min(...xs) - padX) / 2.5) * 2.5;
    maxX = Math.ceil((Math.max(...xs) + padX) / 2.5) * 2.5;
    minY = Math.floor((Math.min(...ys) - padY) / 2.5) * 2.5;
    maxY = Math.ceil((Math.max(...ys) + padY) / 2.5) * 2.5;
  }

  // Trendline
  const { slope, intercept, r2 } = useMemo(
    () => ols(points.map(({ x, y }) => ({ x, y }))),
    [points]
  );

  // Datasets (no extra framing UI)
  type XY = { x: number; y: number };
  const data: ChartData<"scatter" | "line", XY[], unknown> = {
    datasets: [
      {
        type: "line",
        label: "Trendline",
        data: [
          { x: minX, y: slope * minX + intercept },
          { x: maxX, y: slope * maxX + intercept },
        ],
        borderColor: "rgba(255,255,255,0.35)",
        borderWidth: 1.5,
        borderDash: [6, 6],
        pointRadius: 0,
      },
      {
        type: "scatter",
        label: "Years",
        data: colored.map((p) => ({ x: p.x, y: p.y })),
        pointBackgroundColor: colored.map((p) => p.color),
        pointBorderColor: colored.map((p) => p.color),
        pointRadius: 5,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <Chart
      type="scatter"
      data={data}
      options={{
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const yr = (ctx.dataIndex != null && colored[ctx.dataIndex])
                  ? colored[ctx.dataIndex].year
                  : "";
                const x = ctx.parsed.x as number;
                const y = ctx.parsed.y as number;
                const sx = (x > 0 ? "+" : "") + x.toFixed(1) + "%";
                const sy = (y > 0 ? "+" : "") + y.toFixed(1) + "%";
                return `${yr}: Dwellings ${sx}, Pop ${sy}`;
              },
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: "New dwellings change (YoY %)" },
            min: minX,
            max: maxX,
            grid: {
              color: (ctx) =>
                Number((ctx as any).tick?.value) === 0
                  ? "rgba(255,255,255,0.35)"
                  : "rgba(255,255,255,0.06)",
            },
            ticks: {
              color: "#bbb",
              callback: (v) => {
                const num = Number(v);
                return `${num > 0 ? "+" : ""}${num}%`;
              },
            },
          },
          y: {
            title: { display: true, text: "Population change (YoY %)" },
            min: minY,
            max: maxY,
            grid: {
              color: (ctx) =>
                Number((ctx as any).tick?.value) === 0
                  ? "rgba(255,255,255,0.35)"
                  : "rgba(255,255,255,0.06)",
            },
            ticks: {
              color: "#bbb",
              callback: (v) => {
                const num = Number(v);
                return `${num > 0 ? "+" : ""}${num}%`;
              },
            },
          },
        },
        elements: { point: { borderWidth: 0 } },
      }}
    />
  );
}
