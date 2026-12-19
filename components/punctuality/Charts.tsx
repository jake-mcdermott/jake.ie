'use client';
/**
 * The status page's hour-of-day chart, drawn as plain SVG (no chart library).
 * Colours and the hover box are drawn in the SVG itself, so no stylesheet rule
 * (and no other tooltip on the page) can move or hide them.
 */
import { useState } from 'react';
import type { PunctualityData } from './stats';

type Tone = 'pq-good' | 'pq-fair' | 'pq-poor';
export const tone = (v: number | null): Tone | 'pq-none' => (v == null ? 'pq-none' : v >= 90 ? 'pq-good' : v >= 75 ? 'pq-fair' : 'pq-poor');
const n = (x: number) => x.toLocaleString('en-IE');
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;
type HourRow = NonNullable<PunctualityData['byHour']>[number];

/** Hours with fewer arrivals than this are left blank (too few trains to say much). */
/** The service day the chart shows: 06:00 to midnight. The small hours only have a few late-running trains. */
const FIRST_HOUR = 6;
const HOURS = 18;

/** Bands for the hour bars: hours vary less than days do, so a softer scale than the day bars'. */
const hourColour = (v: number) => (v >= 75 ? '#3f9a5c' : v >= 60 ? '#c9a23a' : '#c4434a');

/**
 * One bar per hour, 06:00 to midnight: the share of stops due in that hour
 * that were on time. The worst hour is labelled; hover or tap a bar for its figures.
 */
export function HourChart({ hours, pct }: { hours: HourRow[]; pct: (r: HourRow) => number | null }) {
  const [active, setActive] = useState<number | null>(null);
  const W = 480, H = 200, L = 34, R = 6, T = 18, B = 24;
  const w = (W - L - R) / HOURS;
  const y = (v: number) => T + (H - T - B) * (1 - v / 100);
  const byHour = new Map(hours.map((h) => [h.hour, h]));
  const bars = Array.from({ length: HOURS }, (_, i) => {
    const h = FIRST_HOUR + i;
    const r = byHour.get(h);
    const v = r ? pct(r) : null;
    return v == null ? null : { i, h, v, stops: r!.stops, x: L + i * w };
  }).filter((b): b is NonNullable<typeof b> => b != null);
  if (bars.length < 6) return null;
  const worst = bars.reduce((a, b) => (b.v < a.v ? b : a));
  const total = bars.reduce((s, b) => s + b.stops, 0);
  const average = bars.reduce((s, b) => s + b.v * b.stops, 0) / Math.max(1, total);
  const shown = bars.find((b) => b.h === active) ?? null;

  return (
    <div onMouseLeave={() => setActive(null)}>
      <svg className="pq-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Share of stops on time by hour of day. Worst: ${hh(worst.h)}, ${worst.v.toFixed(0)}%.`}>
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="pq-grid" />
            <text x={L - 6} y={y(v)} className="pq-tick" textAnchor="end" dominantBaseline="middle">{v}%</text>
          </g>
        ))}
        {bars.map((b) => (
          <g key={b.h} onMouseEnter={() => setActive(b.h)} onClick={() => setActive(b.h === active ? null : b.h)} className="pq-hour-hit">
            {/* The whole column is the target, not just the bar: easy to hit short bars and on a phone. */}
            <rect x={b.x} width={w} y={T} height={y(0) - T} fill="transparent" />
            <rect x={b.x + 1.5} width={w - 3} y={y(b.v)} height={y(0) - y(b.v)} rx={1.5}
              fill={hourColour(b.v)} opacity={active != null && b.h !== active ? 0.45 : 1} />
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(average)} y2={y(average)} className="pq-average" />
        {active == null && (
          <text x={worst.x + w / 2} y={y(worst.v) - 6} className="pq-tick pq-callout" textAnchor="middle">{Math.round(worst.v)}%</text>
        )}
        {[6, 9, 12, 15, 18, 21].map((h) => (
          <text key={h} x={L + (h - FIRST_HOUR) * w + w / 2} y={H - 6} className="pq-tick" textAnchor="middle">{hh(h)}</text>
        ))}
        {shown && <HourTip bar={shown} w={w} left={L} right={W - R} top={T} y={y} average={average} />}
      </svg>
    </div>
  );
}

/** The box over a hovered bar: hour, share on time, stops, against the average. Kept inside the chart. */
function HourTip({ bar, w, left, right, top, y, average }: {
  bar: { h: number; v: number; stops: number; x: number }; w: number; left: number; right: number; top: number; y: (v: number) => number; average: number;
}) {
  const BW = 168, BH = 60;
  const diff = Math.round(bar.v - average);
  const cx = bar.x + w / 2;
  const x = Math.min(Math.max(cx - BW / 2, left), right - BW);
  // Above the bar when there's room, else just inside the top of the chart.
  const yTop = Math.max(y(bar.v) - BH - 6, top - 14);
  const lines = [
    `${n(bar.stops)} stops`,
    diff === 0 ? 'About average' : `${Math.abs(diff)} points ${diff > 0 ? 'above' : 'below'} average`,
  ];
  return (
    <g className="pq-hour-tip" pointerEvents="none">
      <rect x={x} y={yTop} width={BW} height={BH} rx={5} />
      <text x={x + 9} y={yTop + 17} className="pq-hour-tip-title">{hh(bar.h)}–{hh((bar.h + 1) % 24)} · {bar.v.toFixed(0)}% on time</text>
      {lines.map((t, i) => <text key={t} x={x + 9} y={yTop + 35 + i * 15} className="pq-hour-tip-text">{t}</text>)}
    </g>
  );
}
