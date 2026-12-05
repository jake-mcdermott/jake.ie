'use client';

import { useState } from 'react';
import { DAYS, pct, type Day, type Disruption, type PunctualityData, type Rule } from './stats';

const RULES: { id: Rule; label: string; rule: string }[] = [
  { id: 'irish', label: 'Irish Rail’s', rule: 'Within 5 min of the timetable (10 for intercity), Irish Rail’s own rule' },
  { id: 'eu', label: 'EU standard', rule: 'Within 5 min of the timetable for every train, the EU standard' },
  { id: 'swiss', label: 'Swiss standard', rule: 'Under 3 min late, the Swiss standard' },
];

const n = (x: number) => x.toLocaleString('en-IE');
const fmtTime = (iso: string) => new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Dublin' }).format(new Date(iso));

/** Day colours, by share on time under the chosen rule. */
const GOOD = 90, FAIR = 75;
const toneOf = (v: number | null | undefined) => (v == null ? 'pq-none' : v >= GOOD ? 'pq-good' : v >= FAIR ? 'pq-fair' : 'pq-poor');
const tone = (d: Day, rule: Rule) => toneOf(d.trains ? pct(d, rule) : null);
const fmtDay = (ymd: string) => new Intl.DateTimeFormat('en-IE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${ymd}T12:00:00Z`));
const dayLine = (d: Day, rule: Rule) => {
  const v = d.trains ? pct(d, rule) : null;
  return v == null ? `${fmtDay(d.date)} · no data` : `${fmtDay(d.date)} · ${v.toFixed(1)}% · ${n(d.trains)} trains${d.stops ? `, ${n(d.stops)} stops` : ''}`;
};

const hhmm = (iso: string) => new Intl.DateTimeFormat('en-IE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Dublin' }).format(new Date(iso));

/** One disruption notice, as in the timeline and under a picked day. */
function Incident({ x, withDate }: { x: Disruption; withDate?: boolean }) {
  return (
    <div className="pq-incident">
      <a href={x.url} className="pq-incident-title">{x.title}</a>
      {x.text && <p>{x.text}</p>}
      <p className="pq-incident-meta">
        {withDate ? `${fmtDay(x.date)}, ` : ''}{hhmm(x.at)}
      </p>
    </div>
  );
}

/** One status-page row: name, period figure, a bar per day, and the hovered day's line. */
function Strip({ strip, rule }: { strip: PunctualityData['strips'][number]; rule: Rule }) {
  const [picked, setPicked] = useState<number | null>(null);
  const v = pct(strip.figures, rule);
  const shown = picked == null ? null : strip.days[picked]!;
  return (
    <div className="pq-strip">
      <p className="pq-strip-head">
        <span className="pq-strip-name">{strip.label}</span>
        <span className="pq-strip-pct">{v == null ? '–' : `${v.toFixed(1)}%`}</span>
      </p>
      <div className="pq-days" onMouseLeave={() => setPicked(null)}>
        {shown && picked != null && (
          <span
            className={`pq-tip${picked < 4 ? ' pq-tip-left' : picked > strip.days.length - 5 ? ' pq-tip-right' : ''}`}
            style={{ left: `${((picked + 0.5) / strip.days.length) * 100}%` }}
            aria-hidden="true"
          >
            <b>{fmtDay(shown.date)}</b>
            {shown.trains ? `${pct(shown, rule)?.toFixed(1) ?? '–'}% on time, ${n(shown.trains)} trains` : 'No data'}
          </span>
        )}
        {strip.days.map((d, i) => (
          <button
            key={d.date}
            type="button"
            className={`pq-day ${tone(d, rule)}`}
            aria-label={dayLine(d, rule)}
            onMouseEnter={() => setPicked(i)}
            onFocus={() => setPicked(i)}
            onBlur={() => setPicked(null)}
            onClick={() => setPicked(i)}
          />
        ))}
      </div>
      <p className="pq-axis"><span>{DAYS} days ago</span><span>{n(strip.stops)} stops</span><span>Today</span></p>
    </div>
  );
}

/** A service row without day-by-day figures (older trains server): one bar for the period. */
function Row({ strip, rule }: { strip: PunctualityData['strips'][number]; rule: Rule }) {
  const v = pct(strip.figures, rule);
  return (
    <div className="pq-strip">
      <p className="pq-strip-head">
        <span className="pq-strip-name">{strip.label}</span>
        <span className="pq-strip-pct">{v == null ? '–' : `${v.toFixed(1)}%`}</span>
      </p>
      <div className="pq-bar" aria-hidden="true"><span className={tone({ ...strip.figures, date: '', trains: 1 }, rule)} style={{ width: `${v ?? 0}%` }} /></div>
      <p className="pq-axis"><span>{n(strip.trains)} trains</span><span>{n(strip.stops)} stops</span></p>
    </div>
  );
}

/** Copies the status card image (/irish-rail-status/card) so it can be pasted into Reddit, WhatsApp…; downloads it where copying images isn't allowed. */
function CopyCard() {
  const [state, setState] = useState<'idle' | 'busy' | 'copied' | 'saved' | 'failed'>('idle');
  const copy = async () => {
    setState('busy');
    try {
      const blob = await fetch('/irish-rail-status/card').then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))));
      const png = blob.type === 'image/png' ? blob : new Blob([blob], { type: 'image/png' });
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
        setState('copied');
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(png);
        a.download = 'irish-rail-status.png';
        a.click();
        URL.revokeObjectURL(a.href);
        setState('saved');
      }
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2500);
  };
  const label = { idle: 'Copy card', busy: 'Copying…', copied: 'Copied', saved: 'Saved', failed: 'Couldn’t copy' }[state];
  return <button type="button" className="pq-copy" onClick={copy} disabled={state === 'busy'}>{label}</button>;
}

const PAGE = 10;

/** Every disruption notice, newest first, 10 to a page. */
function Timeline({ items }: { items: Disruption[] }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / PAGE));
  const shown = items.slice(page * PAGE, page * PAGE + PAGE);
  return (
    <section className="pq-section">
      <h2>Disruptions <span className="pq-h2-unit">{items.length}</span></h2>
      {items.length === 0 ? (
        <p className="pq-none-reported">No disruptions reported.</p>
      ) : (
        <>
          <div className="pq-incidents">{shown.map((x) => <Incident key={x.id} x={x} withDate />)}</div>
          {pages > 1 && (
            <p className="pq-pager">
              <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Previous page">‹</button>
              <span>{page + 1} / {pages}</span>
              <button type="button" disabled={page === pages - 1} onClick={() => setPage(page + 1)} aria-label="Next page">›</button>
            </p>
          )}
        </>
      )}
    </section>
  );
}

/**
 * The punctuality page's figures. One switch picks the rule for "on time",
 * and every percentage on the page follows it.
 */
export default function PunctualityView({ data }: { data: PunctualityData }) {
  const [rule, setRule] = useState<Rule>('irish');
  const headline = pct(data.everyStation, rule);
  const e = data.everyStation;
  // Today and the last 7 days, from the All trains row's days (weighted by stops).
  const allDays = data.strips[0]?.days ?? [];
  const over = (days: Day[]) => {
    let w = 0, sum = 0;
    for (const d of days) {
      const v = d.trains ? pct(d, rule) : null;
      if (v == null) continue;
      const n = d.stops ?? d.trains;
      w += n; sum += v * n;
    }
    return w ? sum / w : null;
  };
  const today = data.hasDaily ? over(allDays.slice(-1)) : null;
  const week = data.hasDaily ? over(allDays.slice(-7)) : null;
  const p1 = (v: number | null) => (v == null ? '–' : `${v.toFixed(1)}%`);

  return (
    <>
      <p className="pq-rules-note">Every figure here is Irish Rail. Choose whose definition of on time to measure it by.</p>
      <div className="pq-rules" role="radiogroup" aria-label="Definition of on time">
        {RULES.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={rule === x.id} className="pq-rule" title={x.rule} onClick={() => setRule(x.id)}>
            {x.label}
          </button>
        ))}
      </div>

      <section className="pq-headline" aria-live="polite">
        <p className={`pq-big ${toneOf(headline)}-text`}>{headline == null ? '–' : `${headline.toFixed(1)}%`}</p>
        <p className="pq-big-label"><strong>On time over the last {data.days} days</strong><br />{RULES.find((x) => x.id === rule)!.rule}</p>
        <dl className="pq-tiles">
          <div><dt>Today</dt><dd className={`${toneOf(today)}-text`}>{p1(today)}</dd></div>
          <div><dt>Last 7 days</dt><dd className={`${toneOf(week)}-text`}>{p1(week)}</dd></div>
          <div><dt>Avg delay</dt><dd>{e.avgLateMin ?? '–'} min</dd></div>
          <div><dt>Worst 10%</dt><dd>{e.p90LateMin ?? '–'} min</dd></div>
        </dl>
        <CopyCard />
      </section>

      <section className="pq-strips" aria-label={data.hasDaily ? 'Day by day' : 'By service'}>
        {data.strips.map((s) => (data.hasDaily ? <Strip key={s.label} strip={s} rule={rule} /> : <Row key={s.label} strip={s} rule={rule} />))}
        {data.hasDaily && <div className="pq-legend" aria-hidden="true">
          <span><i className="pq-good" /> ≥{GOOD}%</span>
          <span><i className="pq-fair" /> {FAIR}–{GOOD}%</span>
          <span><i className="pq-poor" /> &lt;{FAIR}%</span>
          <span><i className="pq-none" /> No data</span>
        </div>}
      </section>

      {data.disruptions && <Timeline items={data.disruptions} />}

      {data.stations.length > 0 && (
        <section className="pq-section">
          <h2>Worst stations</h2>
          <table className="pq-table">
            <thead>
              <tr><th scope="col">Station</th><th scope="col">On time</th><th scope="col">Median (min)</th><th scope="col">90th pct (min)</th><th scope="col">Arrivals</th></tr>
            </thead>
            <tbody>
              {[...data.stations]
                .sort((a, b) => (pct(a, rule) ?? 0) - (pct(b, rule) ?? 0) || (b.p90LateMin ?? 0) - (a.p90LateMin ?? 0))
                .slice(0, 10)
                .map((x) => (
                  <tr key={x.label}>
                    <th scope="row">{x.label}</th>
                    <td>{pct(x, rule)?.toFixed(0) ?? '–'}%</td>
                    <td>{x.medianLateMin?.toFixed(1) ?? '–'}</td>
                    <td>{x.p90LateMin?.toFixed(1) ?? '–'}</td>
                    <td>{n(x.stops)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      )}

      {data.worstRoutes.length > 0 && (
        <section className="pq-section">
          <h2>Worst routes</h2>
          <table className="pq-table">
            <thead>
              <tr><th scope="col">Route</th><th scope="col">On time</th><th scope="col">Median (min)</th><th scope="col">90th pct (min)</th><th scope="col">Trains</th></tr>
            </thead>
            <tbody>
              {[...data.worstRoutes]
                .sort((a, b) => (pct(a, rule) ?? 0) - (pct(b, rule) ?? 0) || (b.p90LateMin ?? 0) - (a.p90LateMin ?? 0))
                .slice(0, 10)
                .map((x) => (
                  <tr key={x.label}>
                    <th scope="row">{x.label}</th>
                    <td>{pct(x, rule)?.toFixed(0) ?? '–'}%</td>
                    <td>{x.medianLateMin?.toFixed(1) ?? '–'}</td>
                    <td>{x.p90LateMin?.toFixed(1) ?? '–'}</td>
                    <td>{n(x.trains)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="pq-about" id="about">
        <h2>About</h2>
        <p>Irish Rail has no status page. Disruptions go out as notices on irishrail.ie and posts on X, and punctuality is published once a period, measured at set timing points.</p>
        <p>Built from <a href="/trains">jake.ie/trains</a>, which logs every train in Irish Rail’s live feed and its arrival at every stop: {n(data.counted)} trains and {n(data.stationArrivals)} arrivals over the last {data.days} days. Early counts as on time. {n(data.excluded)} trains ({((100 * data.excluded) / data.recorded).toFixed(0)}%) with incomplete or impossible feed data are left out. Cancellations aren’t counted yet.</p>
        <p>Inspired by <a href="https://mrshu.github.io/github-statuses/">The Missing GitHub Status Page</a>. Built as an exercise in frustration with the help of a bunch of agents by Jake McDermott (<a href="https://bsky.app/profile/jake.ie">@jake.ie</a>). Not affiliated with Iarnród Éireann.</p>
        <p className="pq-updated">Updated {fmtTime(data.fetchedAt)}</p>
      </section>
    </>
  );
}
