'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { GovDay, GovItem } from './Types';

function formatDateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

type Props = { date: string; slug: string };

export default function PressDetailClient({ date, slug }: Props) {
  const [day, setDay] = useState<GovDay | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/data/gov/${date}.json`)
      .then((r) => {
        if (!r.ok) throw new Error('not found');
        return r.json();
      })
      .then(setDay)
      .catch(() => setNotFound(true));
  }, [date]);

  const item: GovItem | undefined = day?.items.find((i) => i.slug === slug && i.content);

  return (
    <div className="mx-auto max-w-2xl px-6 pt-10 pb-16">
      <Link href={`/gov/${date}`} className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-light)]">
        ‹ {formatDateLabel(date)}
      </Link>

      {!day && !notFound && <p className="mt-8 text-[var(--text-muted)]">Loading…</p>}

      {(notFound || (day && !item)) && (
        <p className="mt-8 text-[var(--text-muted)]">
          Couldn&apos;t find that item for {formatDateLabel(date)}.{' '}
          <Link href={`/gov/${date}`} className="text-[var(--accent-light)] hover:opacity-80 underline underline-offset-2">
            Back to the full day
          </Link>
          .
        </p>
      )}

      {item && (
        <>
          <h1 className="mt-6 text-2xl md:text-[32px] font-semibold leading-tight tracking-tight">{item.title}</h1>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            {item.department}
            {item.department && ' · '}
            {formatDateLabel(item.date)}
            {' · '}
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent-light)] underline underline-offset-2"
            >
              gov.ie ↗
            </a>
          </p>

          <div className="mt-8 text-[17px] text-[var(--text-secondary)] space-y-5 leading-[1.7]">
            {(item.content ?? '').split('\n\n').map((block, i) =>
              block.startsWith('## ') ? (
                <h2 key={i} className="text-lg font-semibold text-[var(--foreground)] pt-2">
                  {block.slice(3)}
                </h2>
              ) : (
                <p key={i}>{block}</p>
              ),
            )}
          </div>

          <p className="mt-10 text-[12px] text-[var(--text-muted)]">
            Archived from{' '}
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent-light)] underline underline-offset-2">
              gov.ie
            </a>{' '}
            on {formatDateLabel(item.date)}. Text may have been updated at the source since.
          </p>
        </>
      )}
    </div>
  );
}
