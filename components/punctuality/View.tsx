'use client';

import { useState } from 'react';
import { DAYS, pct, type Day, type Disruption, type PunctualityData } from './stats';
import { HourChart } from './Charts';

/**
 * Everything on the page uses Irish Rail's own rule for "on time": within 5
 * minutes of the timetable, or 10 for intercity. Early counts as on time.
 */
const RULE = 'irish' as const;
const on = (r: Parameters<typeof pct>[0]) => pct(r, RULE);

const n = (x: number) => x.toLocaleString('en-IE');
const p1 = (v: number | null | undefined) => (v == null ? '–' : `${v.toFixed(1)}%`);
const fmtTime = (iso: string) => new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Dublin' }).format(new Date(iso));
const fmtDay = (ymd: string) => new Intl.DateTimeFormat('en-IE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${ymd}T12:00:00Z`));
const hhmm = (iso: string) => new Intl.DateTimeFormat('en-IE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Dublin' }).format(new Date(iso));

/** Bar colours, by share of stops on time. */
const GOOD = 90, FAIR = 75;
const toneOf = (v: number | null | undefined) => (v == null ? 'pq-none' : v >= GOOD ? 'pq-good' : v >= FAIR ? 'pq-fair' : 'pq-poor');
const dayPct = (d: Day) => (d.trains ? on(d) : null);
const dayLine = (d: Day) => {
  const v = dayPct(d);
  return v == null ? `${fmtDay(d.date)}: no data` : `${fmtDay(d.date)}: ${v.toFixed(1)}% of ${n(d.stops ?? d.trains)} stops on time`;
};

/** One row of bars: a name, its figure for the period and a bar for each day. */
function Strip({ strip }: { strip: PunctualityData['strips'][number] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const shown = picked == null ? null : strip.days[picked]!;
  return (
    <div className="pq-strip">
      <p className="pq-strip-head">
        <span className="pq-strip-name">{strip.label}</span>
        <span className="pq-strip-pct">{p1(on(strip.figures))}</span>
      </p>
      <div className="pq-days" onMouseLeave={() => setPicked(null)}>
        {shown && picked != null && (
          <span
            className={`pq-tip${picked < 4 ? ' pq-tip-left' : picked > strip.days.length - 5 ? ' pq-tip-right' : ''}`}
            style={{ left: `${((picked + 0.5) / strip.days.length) * 100}%` }}
            aria-hidden="true"
          >
            <b>{fmtDay(shown.date)}</b>
            {shown.trains ? `${p1(dayPct(shown))} of ${n(shown.stops ?? shown.trains)} stops on time` : 'No data'}
          </span>
        )}
        {strip.days.map((d, i) => (
          <button
            key={d.date}
            type="button"
            className={`pq-day ${toneOf(dayPct(d))}`}
            aria-label={dayLine(d)}
            onMouseEnter={() => setPicked(i)}
            onFocus={() => setPicked(i)}
            onBlur={() => setPicked(null)}
            onClick={() => setPicked(i)}
          />
        ))}
      </div>
      <p className="pq-axis"><span>{DAYS} days ago</span><span>Today</span></p>
    </div>
  );
}

/** Older trains server, without day-by-day figures: one bar for the period. */
function Row({ strip }: { strip: PunctualityData['strips'][number] }) {
  const v = on(strip.figures);
  return (
    <div className="pq-strip">
      <p className="pq-strip-head">
        <span className="pq-strip-name">{strip.label}</span>
        <span className="pq-strip-pct">{p1(v)}</span>
      </p>
      <div className="pq-bar" aria-hidden="true"><span className={toneOf(v)} style={{ width: `${v ?? 0}%` }} /></div>
    </div>
  );
}

/**
 * How one train is counted: an example (not a real journey), a few of its stops.
 * Late means more than 5 minutes behind the timetable at that stop.
 */
const EXAMPLE: { stop: string; due: string; arrived: string; late: number }[] = [
  { stop: 'Killiney', due: '08:05', arrived: '08:05', late: 0 },
  { stop: 'Dún Laoghaire', due: '08:14', arrived: '08:16', late: 2 },
  { stop: 'Tara Street', due: '08:36', arrived: '08:43', late: 7 },
  { stop: 'Connolly', due: '08:39', arrived: '08:45', late: 6 },
  { stop: 'Howth', due: '09:02', arrived: '09:05', late: 3 },
];

function Methodology({ data }: { data: PunctualityData }) {
  const onTime = EXAMPLE.filter((s) => s.late <= 5).length;
  const left = ((100 * data.excluded) / Math.max(1, data.recorded)).toFixed(0);
  return (
    <section id="methodology">
      <h2>Methodology</h2>
      <p className="pq-text">
        Every time a train reaches a station, its arrival is compared with the timetable for that stop.
        A DART from Bray to Howth is checked at every station along the way, not just at Howth. Here are five of them.
      </p>
      <table className="pq-table pq-example">
        <caption className="pq-caption">Example: five stops on a DART from Bray to Howth</caption>
        <thead>
          <tr><th scope="col">Stop</th><th scope="col">Due</th><th scope="col">Arrived</th><th scope="col">Counted as</th></tr>
        </thead>
        <tbody>
          {EXAMPLE.map((s) => (
            <tr key={s.stop}>
              <th scope="row">{s.stop}</th>
              <td>{s.due}</td>
              <td>{s.arrived}</td>
              <td className={s.late > 5 ? 'pq-late' : undefined}>{s.late > 5 ? `Late (${s.late} min)` : s.late ? `On time (${s.late} min)` : 'On time'}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th scope="row" colSpan={3}>Result</th><td>{onTime} of these {EXAMPLE.length} on time</td></tr>
        </tfoot>
      </table>
      <p className="pq-text">
        On time means within 5 minutes of the timetable, or 10 for intercity trains. That’s Irish Rail’s own rule. Early counts as on time.
      </p>
      <p className="pq-text">
        A few lines are left out because Irish Rail’s live data{' '}
        <a href="https://api.irishrail.ie/realtime/">doesn’t cover them properly</a> and just repeats the timetable, which would make
        every train look on time. These are Mallow to Tralee, Athlone to Westport and Ballina, Limerick Junction to Waterford, Ballybrophy
        to Limerick, Limerick to Ennis, Greystones to Rosslare, Dundalk to Belfast and the lines around Cork.
      </p>
      <p className="pq-footnote">
        {n(data.counted)} trains and {n(data.stationArrivals)} stops in the last {data.days} days. {n(data.excluded)} trains ({left}%) with
        incomplete or impossible live data are left out, and cancelled trains aren’t counted yet.
      </p>
    </section>
  );
}

/**
 * The stretches between neighbouring stations where the most minutes are lost,
 * all trains together, which is where delay actually builds up.
 */
function LostTime({ stretches, perTrain, days }: { stretches: PunctualityData['stretches']; perTrain: boolean; days: number }) {
  const value = (x: (typeof stretches)[number]) => (perTrain ? x.avgMin : x.lostMin);
  const most = Math.max(...stretches.map(value), perTrain ? 0.1 : 1);
  return (
    <section className="pq-section">
      <h2>Where trains lose time</h2>
      <p className="pq-chart-note">
        {perTrain
          ? `Time a train loses on average between neighbouring stations, over the last ${days} days. Only stretches with ten or more trains a day.`
          : `Minutes lost between neighbouring stations over the last ${days} days.`}
      </p>
      <ol className="pq-lost">
        {stretches.map((x) => (
          <li key={`${x.from}|${x.to}`}>
            <span className="pq-lost-name">{x.from} → {x.to}</span>
            <span className="pq-lost-bar" aria-hidden="true"><i style={{ width: `${(100 * value(x)) / most}%` }} /></span>
            <span className="pq-lost-min">{perTrain ? `${x.avgMin.toFixed(1)} min` : `${n(x.lostMin)} min`}</span>
            <span className="pq-lost-share">
              {x.lostSharePct != null && `${Math.round(x.lostSharePct)}% of ${n(x.trains)} trains lose time here`}
              {perTrain && ` · ${n(x.lostMin)} min in all`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Disruptions shown at first; older ones are a click away. */
const RECENT_DAYS = 14;

/** Irish Rail’s disruption notices, newest first: the last 14 days, then older on request. */
function Disruptions({ items, asOf }: { items: Disruption[]; asOf: string }) {
  const [all, setAll] = useState(false);
  // Counted back from when the figures were fetched, so the server and browser agree.
  const cutoff = Date.parse(asOf) - RECENT_DAYS * 86_400_000;
  const recent = items.filter((x) => Date.parse(x.at) >= cutoff);
  const older = items.length - recent.length;
  const shown = all ? items : recent;
  return (
    <section className="pq-section">
      <h2>Disruptions</h2>
      {shown.length === 0 ? (
        <p className="pq-text">None reported in the last {all ? DAYS : RECENT_DAYS} days.</p>
      ) : (
        <div className="pq-incidents">
          {shown.map((x) => (
            <div key={x.id} className="pq-incident">
              <a href={x.url} className="pq-incident-title">{x.title}</a>
              {x.text && <p>{x.text}</p>}
              <p className="pq-incident-meta">{fmtDay(x.date)}, {hhmm(x.at)}</p>
            </div>
          ))}
        </div>
      )}
      {!all && older > 0 && (
        <button type="button" className="pq-more" onClick={() => setAll(true)}>
          Show older ({older})
        </button>
      )}
    </section>
  );
}

type Ranked = PunctualityData['stations'][number] | PunctualityData['worstRoutes'][number];

/**
 * A ranked table with a switch between the least and the most punctual. The
 * switch only shows when there's a most punctual list (newer trains server).
 */
function RankedTable({ title, name, count, rows }: {
  title: string;
  name: string;
  count: (x: Ranked) => [string, string];
  rows: { worst: Ranked[]; best: Ranked[] };
}) {
  const [which, setWhich] = useState<'worst' | 'best'>('worst');
  const list = rows[which].length ? rows[which] : rows.worst;
  if (!list.length) return null;
  const cap = title[0].toUpperCase() + title.slice(1);
  return (
    <section className="pq-section">
      <div className="pq-section-head">
        <h2>{rows.best.length ? cap : `Least punctual ${title}`}</h2>
        {rows.best.length > 0 && (
          <div className="pq-tabs" role="group" aria-label={`Show least or most punctual ${title}`}>
            <button type="button" aria-pressed={which === 'worst'} onClick={() => setWhich('worst')}>Least punctual</button>
            <span aria-hidden="true">·</span>
            <button type="button" aria-pressed={which === 'best'} onClick={() => setWhich('best')}>Most punctual</button>
          </div>
        )}
      </div>
      <table className="pq-table pq-ranked">
        <colgroup><col className="pq-col-name" /><col className="pq-col-num" /><col className="pq-col-num" /><col className="pq-col-num" /></colgroup>
        <thead>
          <tr><th scope="col">{name}</th><th scope="col">On time</th><th scope="col">Typical delay</th><th scope="col">{count(list[0])[0]}</th></tr>
        </thead>
        <tbody>
          {list.map((x) => (
            <tr key={x.label}>
              <th scope="row">{x.label}</th>
              <td>{on(x)?.toFixed(0) ?? '–'}%</td>
              <td>{x.medianLateMin == null ? '–' : `${x.medianLateMin < 0.05 ? '0' : x.medianLateMin.toFixed(1)} min`}</td>
              <td>{count(x)[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function PunctualityView({ data }: { data: PunctualityData }) {
  const headline = on(data.everyStation);
  // Today and the last 7 days, from the All trains row (weighted by stops).
  const allDays = data.strips[0]?.days ?? [];
  const over = (days: Day[]) => {
    let w = 0, sum = 0;
    for (const d of days) {
      const v = dayPct(d);
      if (v == null) continue;
      const k = d.stops ?? d.trains;
      w += k; sum += v * k;
    }
    return w ? sum / w : null;
  };
  const today = data.hasDaily ? over(allDays.slice(-1)) : null;
  const week = data.hasDaily ? over(allDays.slice(-7)) : null;
  const byWorst = (a: Ranked, b: Ranked) => (on(a) ?? 0) - (on(b) ?? 0) || (b.medianLateMin ?? 0) - (a.medianLateMin ?? 0);
  const byBest = (a: Ranked, b: Ranked) => (on(b) ?? 0) - (on(a) ?? 0) || (a.medianLateMin ?? 0) - (b.medianLateMin ?? 0) || b.trains - a.trains;
  const stationRows = { worst: [...data.stations].sort(byWorst).slice(0, 10), best: [...data.stations].sort(byBest).slice(0, 10) };
  const routeRows = { worst: [...data.worstRoutes].sort(byWorst).slice(0, 10), best: [...data.bestRoutes].sort(byBest).slice(0, 10) };

  return (
    <>
      <p className="pq-lede">Every Irish Rail train, checked against the timetable at each stop.</p>

      <section className="pq-headline" aria-live="polite">
        <p className={`pq-big ${toneOf(headline)}-text`}>{p1(headline)}</p>
        <p className="pq-big-label">of stops on time over the last {data.days} days ({n(data.stationArrivals)} stops)</p>
        {data.hasDaily && (
          <p className="pq-figures">
            Today <b className={`${toneOf(today)}-text`}>{p1(today)}</b>
            <span aria-hidden="true"> · </span>
            Last 7 days <b className={`${toneOf(week)}-text`}>{p1(week)}</b>
            {data.everyStation.avgLateMin != null && <><span aria-hidden="true"> · </span>Average delay at a stop <b>{data.everyStation.avgLateMin} min</b></>}
          </p>
        )}
      </section>

      <section className="pq-strips" aria-label={data.hasDaily ? 'Day by day' : 'By service'}>
        {data.strips.map((s) => (data.hasDaily ? <Strip key={s.label} strip={s} /> : <Row key={s.label} strip={s} />))}
        {data.hasDaily && (
          <p className="pq-legend" aria-hidden="true">
            <span><i className="pq-good" /> {GOOD}% or more</span>
            <span><i className="pq-fair" /> {FAIR}–{GOOD}%</span>
            <span><i className="pq-poor" /> under {FAIR}%</span>
            <span><i className="pq-none" /> no data</span>
          </p>
        )}
      </section>

      {data.byHour && (
        <section className="pq-section">
          <h2>By hour of day</h2>
          <p className="pq-chart-note">Share of stops on time, by the hour the train was due there. The dashed line is the average.</p>
          <HourChart hours={data.byHour} pct={on} />
        </section>
      )}

      {data.disruptions && <Disruptions items={data.disruptions} asOf={data.fetchedAt} />}

      {data.stretches.length > 0 && <LostTime stretches={data.stretches.slice(0, 8)} perTrain={data.stretchesPerTrain} days={data.days} />}

      <RankedTable title="stations" name="Station" count={(x) => ['Stops', n('stops' in x ? x.stops : 0)]} rows={stationRows} />
      <RankedTable title="routes" name="Route" count={(x) => ['Trains', n(x.trains)]} rows={routeRows} />

      <div className="pq-notes">
      <Methodology data={data} />

      <section className="pq-about" id="about">
        <h2>About</h2>
        <p className="pq-text">
          Irish Rail has no status page. Disruptions go out as notices on irishrail.ie and posts on X, and punctuality
          is published once a period, measured at set timing points. The data here comes from{' '}
          <a href="/trains">jake.ie/trains</a>, which records every train in Irish Rail’s live feed.
        </p>
        <p className="pq-text">
          Inspired by <a href="https://mrshu.github.io/github-statuses/">The Missing GitHub Status Page</a>.
          Made by <a href="https://jake.ie">Jake McDermott</a>. Not affiliated with Iarnród Éireann.
        </p>
        <p className="pq-updated">Updated {fmtTime(data.fetchedAt)}</p>
      </section>
      </div>
    </>
  );
}
