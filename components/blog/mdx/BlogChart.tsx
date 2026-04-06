'use client';

import { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  LineController,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

Chart.register(
  BarController,
  LineController,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

// Muted ink palette — readable on paper background
const PALETTE = ['#5b8fd4', '#4a7a54', '#9e7a3a', '#7a5a9e', '#c4502c', '#5a7a8a'];

interface Dataset {
  label: string;
  data: number[];
  color?: string;
}

interface BlogChartProps {
  /** Comma-separated x-axis labels e.g. "Jan,Feb,Mar" */
  labels: string;
  /**
   * JSON string of dataset(s).
   * Single series:  '[{"label":"Commits","data":[23,41,18]}]'
   * Multi-series:   '[{"label":"A","data":[1,2]},{"label":"B","data":[3,4]}]'
   * With color:     '[{"label":"X","data":[5,10],"color":"#4a7c9e"}]'
   */
  datasets: string;
  /** Optional chart title */
  title?: string;
  /** 'bar' | 'line' — defaults to 'bar' */
  type?: 'bar' | 'line';
  /** Canvas height in px — defaults to 260 */
  height?: number;
  /** Fill area under line charts */
  fill?: boolean;
}

export default function BlogChart({
  labels: labelsStr,
  datasets: datasetsStr,
  title,
  type = 'bar',
  height = 260,
  fill = false,
}: BlogChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    let labels: string[] = [];
    let datasets: Dataset[] = [];

    try {
      labels = labelsStr.split(',').map((s) => s.trim());
      datasets = JSON.parse(datasetsStr);
    } catch (e) {
      console.error('[BlogChart] Failed to parse props:', e);
      return;
    }

    if (!datasets.length) return;

    chartRef.current?.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type,
      data: {
        labels,
        datasets: datasets.map((ds, i) => {
          const color = ds.color ?? PALETTE[i % PALETTE.length];
          return {
            label: ds.label,
            data: ds.data,
            backgroundColor: type === 'bar'
              ? color + '28'
              : fill ? color + '18' : 'transparent',
            borderColor: color,
            borderWidth: 1.5,
            borderRadius: 0,            // no rounded corners — cleaner
            tension: type === 'line' ? 0.3 : undefined,
            fill: type === 'line' ? fill : undefined,
            pointBackgroundColor: '#f7f6f2',
            pointBorderColor: color,
            pointBorderWidth: 1.5,
            pointRadius: type === 'line' ? 3 : undefined,
            pointHoverRadius: type === 'line' ? 5 : undefined,
          };
        }),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#666660',
              font: { size: 11 },
              boxWidth: 10,
              boxHeight: 10,
              padding: 16,
            },
          },
          title: title
            ? {
                display: true,
                text: title,
                color: '#a8a7a0',
                font: { size: 12, weight: 'normal' },
                padding: { bottom: 16 },
                align: 'start',
              }
            : { display: false },
          tooltip: {
            backgroundColor: '#1a1917',
            titleColor: '#eceae2',
            bodyColor: '#a8a7a0',
            borderColor: '#333330',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 0,
          },
        },
        scales: {
          x: {
            ticks: { color: '#555552', font: { size: 11 } },
            grid: { color: '#1e1d1b' },
            border: { color: '#333330' },
          },
          y: {
            ticks: { color: '#555552', font: { size: 11 } },
            grid: { color: '#1e1d1b' },
            border: { color: '#333330' },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [labelsStr, datasetsStr, title, type, fill]);

  return (
    <div
      style={{
        margin: '1.75rem 0',
        borderTop: '1px solid #252523',
        borderBottom: '1px solid #252523',
        padding: '1.25rem 0',
      }}
    >
      <div style={{ height }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
