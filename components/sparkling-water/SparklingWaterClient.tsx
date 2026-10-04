'use client';

import Image from 'next/image';
import { useMemo } from 'react';
import { sparklingWaters } from './data';

const CRITERIA = [
  'Plain sparkling water only. No flavours, no additives, no infusions.',
  'Judged on taste, power (carbonation intensity), and price.',
  'Score is the average of the three, each out of 10.',
];

function PhotoSlot({ src, alt }: { src?: string; alt: string }) {
  if (src) {
    return (
      <div
        className="relative h-20 w-20 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-lg"
        style={{ border: '1px solid var(--border-subtle)' }}
      >
        <Image src={src} alt={alt} fill className="object-cover" />
      </div>
    );
  }
  return (
    <div
      className="flex h-20 w-20 sm:h-28 sm:w-28 shrink-0 items-center justify-center rounded-lg"
      style={{ border: '1px dashed var(--border-subtle)' }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-7 w-7 sm:h-8 sm:w-8"
        style={{ color: 'var(--text-muted)' }}
      >
        <path
          d="M9 2h6l.5 3H8.5L9 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 5h7l1 4.5c.6 2.7.9 5.5.9 8.3 0 .9-.7 1.6-1.6 1.6H8.2c-.9 0-1.6-.7-1.6-1.6 0-2.8.3-5.6.9-8.3L8.5 5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M7.3 13h9.4" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-12 shrink-0" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      <div className="h-1 flex-1 rounded-full" style={{ background: 'var(--border-subtle)' }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${value * 10}%`, background: 'var(--text-muted)' }}
        />
      </div>
      <span className="w-4 shrink-0 text-right" style={{ color: 'var(--text-secondary)' }}>
        {value}
      </span>
    </div>
  );
}

export default function SparklingWaterClient() {
  const rows = useMemo(() => {
    const withScore = sparklingWaters.map((w) => ({
      ...w,
      score: (w.taste + w.power + w.price) / 3,
    }));
    return withScore
      .sort((a, b) => b.score - a.score)
      .map((w, i) => ({ ...w, rank: i + 1 }));
  }, []);

  return (
    <>
      <h1
        className="text-2xl sm:text-3xl font-bold"
        style={{ fontFamily: "'Syne', sans-serif" }}
      >
        Sparkling Water Power Rankings
      </h1>

      <section className="mt-6 mb-10">
        <h2
          className="mb-2 text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Criteria
        </h2>
        <ul
          className="list-disc space-y-1 pl-4 text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          {CRITERIA.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col gap-4">
        {rows.map((r) => (
          <article
            key={r.name}
            className="flex gap-4 sm:gap-6 rounded-xl p-4 sm:p-6 transition-shadow duration-300 hover:shadow-sm"
            style={{
              border: '1px solid var(--border-subtle)',
              background: 'color-mix(in srgb, var(--background) 60%, transparent)',
            }}
          >
            <PhotoSlot src={r.image} alt={r.name} />

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="mb-1 flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {String(r.rank).padStart(2, '0')}
                  </span>
                  <h3
                    className="text-lg font-semibold"
                    style={{ fontFamily: "'Syne', sans-serif" }}
                  >
                    {r.name}
                  </h3>
                </div>
                <span className="text-lg font-semibold shrink-0">{r.score.toFixed(1)}</span>
              </div>

              <p
                className="mb-4 text-sm"
                style={{ color: 'var(--text-secondary)', fontFamily: "'Lora', serif" }}
              >
                {r.blurb}
              </p>

              <div className="mt-auto flex flex-col gap-1.5">
                <StatRow label="Taste" value={r.taste} />
                <StatRow label="Power" value={r.power} />
                <StatRow label="Price" value={r.price} />
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-6 text-xs" style={{ color: 'var(--text-muted)' }}>
        Placeholder data. Real photos and reviews coming soon.
      </p>
    </>
  );
}
