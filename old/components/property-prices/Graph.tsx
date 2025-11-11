import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend);

interface PriceData {
  year: string;
  price: number;
}
interface GraphProps {
  pricesData: Record<string, PriceData[]>;
  selectedCounties: string[];
}

const Graph: React.FC<GraphProps> = ({ pricesData, selectedCounties }) => {
  const colorPalette = [
    "rgba(75, 192, 192, 1)",
    "rgba(255, 99, 132, 1)",
    "rgba(54, 162, 235, 1)",
    "rgba(153, 102, 255, 1)",
    "rgba(255, 159, 64, 1)",
    "rgba(255, 205, 86, 1)",
    "rgba(201, 203, 207, 1)",
    "rgba(0, 204, 255, 1)",
    "rgba(0, 255, 127, 1)",
    "rgba(255, 165, 0, 1)",
  ];

  const labels =
    Object.values(pricesData).length > 0
      ? Object.values(pricesData)[0].map((i) => i.year)
      : [];

  const chartData = {
    labels,
    datasets: selectedCounties.map((county, index) => ({
      label: county,
      data: pricesData[county]?.map((i) => i.price) ?? [],
      borderColor: colorPalette[index % colorPalette.length],
      borderWidth: 2.5,
      pointRadius: 0,            // cleaner on mobile
      pointHoverRadius: 4,
      tension: 0.2,
    })),
  };

  return (
    // This wrapper controls the height; the canvas will fill it.
    <div className="w-full h-full">
      <Line
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { boxWidth: 16, boxHeight: 16, usePointStyle: true, pointStyle: "line" },
            },
            title: {
              display: true,
              text: "Average Property Prices (2010 - 2025)",
              font: { size: 14, weight: "bold" }, // smaller title so it doesn’t crowd on phones
              color: "#fff"
            },
            tooltip: {
              mode: "index",
              intersect: false,
              callbacks: {
                label: (ctx) => {
                  const county = ctx.dataset.label || "";
                  const price = Number(ctx.raw ?? 0).toLocaleString("en-IE");
                  return `${county}: €${price}`;
                },
              },
            },
          },
          scales: {
            x: {
              ticks: { maxRotation: 0, autoSkip: true },
              grid: { color: "rgba(200,200,200,0.12)" },
            },
            y: {
              ticks: {
                callback: (value) => {
                  const num = Number(value);
                  if (num >= 1000) {
                    return `€${(num / 1000).toFixed(0)}k`; // e.g. 100000 -> €100k
                  }
                  return `€${num}`;
                }
              },
              grid: { color: "rgba(200,200,200,0.12)" },
            }
          },
        }}
      />
    </div>
  );
};

export default Graph;
