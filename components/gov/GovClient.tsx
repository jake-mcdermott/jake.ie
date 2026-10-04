'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { GovDay, GovIndex, GovItem } from './Types';

const linkClass = 'text-[var(--accent-light)] underline';

function formatDateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function splitDay(day: GovDay) {
  return {
    announcements: day.items.filter((i) => i.type === 'press_release' || i.type === 'cabinet'),
    bills: day.items.filter((i) => i.type === 'bill'),
    debates: day.items.filter((i) => i.type === 'debate'),
    divisions: day.items.filter((i) => i.type === 'division'),
    questions: day.items.filter((i) => i.type === 'question'),
  };
}

async function fetchDay(d: string): Promise<GovDay | null> {
  try {
    const r = await fetch(`/data/gov/${d}.json`);
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

function ItemRow({ item }: { item: GovItem }) {
  const hasDetail = Boolean(item.content && item.slug);
  const meta = item.department ?? item.chamber ?? item.summary;
  return (
    <li>
      {hasDetail ? (
        <Link href={`/gov/${item.date}/press/${encodeURIComponent(item.slug!)}`} className={linkClass}>
          {item.title}
        </Link>
      ) : (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {item.title}
        </a>
      )}
      {meta && ` — ${meta}`}
      {hasDetail && (
        <>
          {' ('}
          <a href={item.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
            gov.ie
          </a>
          {')'}
        </>
      )}
    </li>
  );
}

function DayBlock({ day, primary }: { day: GovDay; primary: boolean }) {
  const { announcements, bills, questions } = splitDay(day);
  const listed = [...announcements, ...bills];
  const questionsUrl = `https://www.oireachtas.ie/en/debates/question/${day.date}/`;
  const notices = [day.sources.oireachtas, day.sources.govie].filter((s) => s.status === 'error' || s.note);

  return (
    <section className={primary ? '' : 'mt-8 pt-6 border-t border-[var(--border)]'}>
      {primary ? (
        <h1 className="text-2xl font-bold mb-2">{formatDateLabel(day.date)}</h1>
      ) : (
        <h2 className="text-lg font-bold mb-2">{formatDateLabel(day.date)}</h2>
      )}

      {listed.length === 0 && <p className="text-[var(--text-secondary)]">Nothing to show for this date.</p>}

      {listed.length > 0 && (
        <ul className="list-disc list-inside space-y-2">
          {listed.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </ul>
      )}

      {questions.length > 0 && (
        <p className="mt-3">
          <a href={questionsUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {plural(questions.length, 'question')} answered
          </a>
        </p>
      )}

      {notices.map((s, i) => (
        <p key={i} className="text-[12px] text-[var(--text-muted)] mt-3">
          Note: {s.note ?? 'one or more sources failed to fetch for this date, so this list may be incomplete.'}
        </p>
      ))}
    </section>
  );
}

const MIN_INITIAL_ITEMS = 5;
const MAX_INITIAL_DAYS = 10;

function listableCount(d: GovDay): number {
  return d.items.filter((i) => i.type === 'press_release' || i.type === 'cabinet' || i.type === 'bill').length;
}

type Props = { date?: string };

export default function GovClient({ date }: Props) {
  const [index, setIndex] = useState<GovIndex | null>(null);
  const [dayCache, setDayCache] = useState<Record<string, GovDay>>({});
  const [loadedDates, setLoadedDates] = useState<string[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    fetch('/data/gov/index.json')
      .then((r) => (r.ok ? r.json() : { dates: [] }))
      .then(setIndex)
      .catch(() => setIndex({ dates: [] }));
  }, []);

  const resolvedDate = date ?? index?.dates[0] ?? null;

  useEffect(() => {
    if (!resolvedDate || !index) return;
    let cancelled = false;
    setNotFound(false);
    setLoadedDates([]);
    setDayCache({});

    (async () => {
      const startIdx = index.dates.indexOf(resolvedDate);
      // Anchor date isn't in the archive at all (e.g. a hand-typed URL) — try it directly.
      if (startIdx === -1) {
        const d = await fetchDay(resolvedDate);
        if (cancelled) return;
        if (!d) {
          setNotFound(true);
          return;
        }
        setDayCache({ [resolvedDate]: d });
        setLoadedDates([resolvedDate]);
        return;
      }

      const newCache: Record<string, GovDay> = {};
      const newDates: string[] = [];
      let totalItems = 0;

      for (let i = startIdx; i < index.dates.length && newDates.length < MAX_INITIAL_DAYS; i++) {
        const dt = index.dates[i];
        const d = await fetchDay(dt);
        if (cancelled) return;
        if (d) {
          newCache[dt] = d;
          newDates.push(dt);
          totalItems += listableCount(d);
        }
        if (totalItems >= MIN_INITIAL_ITEMS) break;
      }

      if (newDates.length === 0) {
        setNotFound(true);
        return;
      }
      setDayCache(newCache);
      setLoadedDates(newDates);
    })();

    return () => {
      cancelled = true;
    };
  }, [resolvedDate, index]);

  const lastLoadedDate = loadedDates[loadedDates.length - 1];
  const lastLoadedIdx = useMemo(
    () => (index && lastLoadedDate ? index.dates.indexOf(lastLoadedDate) : -1),
    [index, lastLoadedDate],
  );
  const nextOlderDate = index && lastLoadedIdx >= 0 ? index.dates[lastLoadedIdx + 1] : undefined;
  const isLatest = Boolean(index && resolvedDate && index.dates[0] === resolvedDate);

  const loadMore = async () => {
    if (!nextOlderDate || loadingMore) return;
    setLoadingMore(true);
    const d = await fetchDay(nextOlderDate);
    if (d) {
      setDayCache((prev) => ({ ...prev, [nextOlderDate]: d }));
      setLoadedDates((prev) => [...prev, nextOlderDate]);
    }
    setLoadingMore(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      {resolvedDate && loadedDates.length > 0 && (
        <p className="mb-6 text-sm">
          {!isLatest && (
            <>
              <Link href="/gov" className={linkClass}>
                Latest
              </Link>
              {' | '}
            </>
          )}
          <Link href="/gov/about" className={linkClass}>
            About
          </Link>
        </p>
      )}

      {!resolvedDate && index && <p className="text-[var(--text-muted)]">No data has been recorded yet.</p>}

      {resolvedDate && notFound && (
        <p className="text-[var(--text-muted)]">
          No data recorded for {resolvedDate}.{' '}
          <Link href="/gov" className={linkClass}>
            Jump to the latest day
          </Link>
          .
        </p>
      )}

      {resolvedDate && !notFound && loadedDates.length === 0 && (
        <p className="text-[var(--text-muted)]">Loading…</p>
      )}

      {loadedDates.map((d, i) => {
        const day = dayCache[d];
        if (!day) return null;
        return <DayBlock key={d} day={day} primary={i === 0} />;
      })}

      {loadedDates.length > 0 && (
        <p className="mt-8">
          {nextOlderDate ? (
            <button type="button" onClick={loadMore} disabled={loadingMore} className={linkClass}>
              {loadingMore ? 'Loading…' : 'More'}
            </button>
          ) : (
            <span className="text-[var(--text-muted)]">Start of the archive.</span>
          )}
        </p>
      )}
    </div>
  );
}
