"use client";

import { useEffect, useState } from "react";
import styles from "./bank-holiday.module.css";

/* ---------- Irish public holiday rules (Organisation of Working Time Act 1997) ---------- */

type Day = { y: number; m: number; d: number }; // m is 0-based
type Holiday = { o: Day; name: string; key: number };

const TZ = "Europe/Dublin";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

function easterSunday(y: number): Day {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return { y, m: Math.floor((h + l - 7 * m + 114) / 31) - 1, d: ((h + l - 7 * m + 114) % 31) + 1 };
}
const dow = (o: Day) => new Date(Date.UTC(o.y, o.m, o.d)).getUTCDay();
const addDays = (o: Day, n: number): Day => {
  const t = new Date(Date.UTC(o.y, o.m, o.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
};
const firstMonday = (y: number, m: number): Day => {
  const o = { y, m, d: 1 };
  while (dow(o) !== 1) o.d++;
  return o;
};
const lastMonday = (y: number, m: number): Day => {
  const o = { y, m, d: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() };
  while (dow(o) !== 1) o.d--;
  return o;
};
const keyOf = (o: Day) => o.y * 10000 + (o.m + 1) * 100 + o.d;

function holidays(y: number): Holiday[] {
  const feb1 = { y, m: 1, d: 1 };
  const list: [Day, string][] = [
    [{ y, m: 0, d: 1 }, "New Year's Day"],
    [dow(feb1) === 5 ? feb1 : firstMonday(y, 1), "St Brigid's Day"], // 1 Feb if Friday, else first Monday
    [{ y, m: 2, d: 17 }, "St Patrick's Day"],
    [addDays(easterSunday(y), 1), "Easter Monday"],
    [firstMonday(y, 4), "the May bank holiday"],
    [firstMonday(y, 5), "the June bank holiday"],
    [firstMonday(y, 7), "the August bank holiday"],
    [lastMonday(y, 9), "the October bank holiday"],
    [{ y, m: 11, d: 25 }, "Christmas Day"],
    [{ y, m: 11, d: 26 }, "St Stephen's Day"],
  ];
  return list.map(([o, name]) => ({ o, name, key: keyOf(o) }));
}

/* ---------- Irish-time helpers ---------- */

function dublinParts(date: Date) {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date).forEach((x) => (p[x.type] = x.value));
  return { y: +p.year, m: +p.month - 1, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
}
// UTC instant of 00:00 Irish time on a date
function dublinMidnight(o: Day) {
  let g = Date.UTC(o.y, o.m, o.d);
  for (let i = 0; i < 2; i++) {
    const p = dublinParts(new Date(g));
    g -= Date.UTC(p.y, p.m, p.d, p.h, p.mi, p.s) - Date.UTC(o.y, o.m, o.d);
  }
  return g;
}
const longDate = (o: Day) => `${DAYS[dow(o)]} ${o.d} ${MONTHS[o.m]}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Banker GIF: only shown on the bank holiday itself ---------- */

const BANKER_GIF = "https://media.tenor.com/K8kPYEnjyQYAAAAM/alien-dance.gif";

function BankerGif() {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // A plain <img>, so the Tenor link needs no next/image config (and stays animated).
    // Its space is held from the start and it fades in once loaded, so nothing jumps.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`${styles.gif} ${loaded ? styles.gifIn : ""}`}
      src={BANKER_GIF}
      alt="An alien dancing"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}

/* ---------- Component ---------- */

export default function Countdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Preview another day with ?date=YYYY-MM-DD (e.g. ?date=2026-12-25 for a banker).
    const preview = new URLSearchParams(window.location.search).get("date");
    if (preview && /^\d{4}-\d{2}-\d{2}$/.test(preview)) {
      const t = new Date(`${preview}T12:00:00Z`);
      if (!isNaN(t.getTime())) {
        setNow(t);
        return;
      }
    }
    setNow(new Date());
    // No seconds on screen, so a few checks a minute are plenty.
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    // Server render / first paint: an empty space the same size, so the countdown
    // fades in once it knows the time instead of swapping out a stand-in.
    return <section className={styles.wrap} aria-busy="true" />;
  }

  const p = dublinParts(now);
  const today: Day = { y: p.y, m: p.m, d: p.d };
  const todayKey = keyOf(today);
  const all = [...holidays(today.y), ...holidays(today.y + 1)];
  const isHoliday = new Set(all.map((h) => h.key));
  const hit = all.find((h) => h.key === todayKey);
  const next = all.find((h) => h.key > todayKey)!;

  if (hit) {
    return (
      <section className={`${styles.wrap} ${styles.in} ${styles.banker}`} aria-live="polite">
        <BankerGif />
        <h1 className={styles.big}>Banker!</h1>
        <p className={styles.line}>
          It&rsquo;s <b>{hit.name}</b>. Enjoy it. The next one is {next.name}, {longDate(next.o)}.
        </p>
      </section>
    );
  }

  const secs = Math.max(0, Math.floor((dublinMidnight(next.o) - now.getTime()) / 1000));
  const dd = Math.floor(secs / 86400), hh = Math.floor((secs % 86400) / 3600);
  const mm = Math.floor((secs % 3600) / 60);

  let workDays = 0;
  for (let c = addDays(today, 1); keyOf(c) < next.key; c = addDays(c, 1)) {
    const w = dow(c);
    if (w !== 0 && w !== 6 && !isHoliday.has(keyOf(c))) workDays++;
  }

  const bigNum = dd >= 1 ? dd : hh >= 1 ? hh : mm;
  const unit = dd >= 1 ? (dd === 1 ? "day" : "days") : hh >= 1 ? (hh === 1 ? "hour" : "hours") : mm === 1 ? "minute" : "minutes";
  const nextDow = dow(next.o);

  return (
    <section className={`${styles.wrap} ${styles.in}`} aria-live="polite">
      <p className={styles.q}>The next bank holiday is in</p>
      <h1 className={styles.big}>{bigNum}</h1>
      <p className={styles.unit}>{unit}</p>
      <p className={styles.work}>
        {workDays === 0 ? (
          "No more working days. You’re there."
        ) : (
          <>
            <span className={styles.workNum}>{workDays}</span>{" "}
            {workDays === 1 ? "working day" : "working days"} to go
          </>
        )}
      </p>
      <p className={styles.line}>
        <b>{cap(next.name)}</b>, {longDate(next.o)}.
      </p>
      {(nextDow === 0 || nextDow === 6) && (
        <p className={styles.note}>
          It falls on a {DAYS[nextDow]}, so there&rsquo;s no automatic Monday off. You&rsquo;re owed a paid
          day off within a month, an extra day&rsquo;s leave or an extra day&rsquo;s pay instead.
        </p>
      )}
    </section>
  );
}
