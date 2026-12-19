/**
 * The train tracker's punctuality stats (jake.ie/trains/api/stats, served by
 * the trains app), fetched on the server and cut down to what
 * jake.ie/irish-rail-status shows.
 */

/** Days shown: one bar each, like a status page. */
export const DAYS = 30;
/**
 * Where the trains app answers. On Fly this is TRAINS_API=https://jake-trains.fly.dev
 * (set in fly.toml), so it skips the hop through jake.ie. Unset, as in the CI
 * build that prerenders the page, it's the public address.
 * Read on each fetch rather than once, so the running server picks up the env var.
 */
const trainsApi = () => (process.env.TRAINS_API ?? 'https://jake.ie').replace(/\/$/, '');
const statsUrl = () => `${trainsApi()}/trains/api/stats?days=${DAYS}`;
const historyUrl = () => `${trainsApi()}/trains/api/updates/history?days=${DAYS}`;
/** The map's own feed (last 3 days): used while the history endpoint isn't deployed. */
const updatesUrl = () => `${trainsApi()}/trains/api/updates`;

interface Notice { id: string; title?: string; text: string; url: string; at: string; until?: string; lines?: string[] }
const LINE_LABEL: Record<string, string> = { dart: 'DART', northern: 'Northern', southeastern: 'South Eastern', western: 'Western', kildare: 'South Western' };

/** One of Irish Rail's disruption notices. */
export interface Disruption {
  id: string; title: string; text: string; url: string;
  /** Posted (ISO), and its Irish date (YYYY-MM-DD). */
  at: string; date: string;
  /** Minutes until it left Irish Rail's feed; null while it's still listed (Irish Rail leaves cleared notices up, so that's not "ongoing"); undefined if not tracked. */
  minutes?: number | null;
  lines: string[];
}

export type Rule = 'irish' | 'eu' | 'swiss';

/** euPct: only from the newer trains server (absent before). */
interface RuleFigures { onTimePct: number | null; swissPct?: number | null; euPct?: number | null }
interface Row extends RuleFigures { trains: number; medianLateMin: number | null; p90LateMin: number | null }
interface StationsRow extends RuleFigures { stops: number; trains: number; avgLateMin: number | null; medianLateMin: number | null; p90LateMin: number | null }
interface RouteRow extends Row { origin: string; destination: string; stations: StationsRow }
interface Segment { from: string; to: string; fromNode: string | null; toNode: string | null; trains: number; avgGainMin: number; medianGainMin: number; p90GainMin: number; lostMin: number; lostSharePct?: number }

/** The parts of /api/stats this page reads. */
interface StatsResponse {
  days?: number;
  recorded: number;
  counted: number;
  excluded: { total: number };
  byRoute: RouteRow[];
  /** Most punctual routes first; absent on an older trains server. */
  bestRoutes?: RouteRow[];
  stations: { overall: StationsRow; byService: (StationsRow & { service: string })[] };
  /** busyWorstAverage: absent on an older trains server. */
  segments?: { worst: Segment[]; busyWorstAverage?: Segment[]; busyTrains?: number };
  /** Punctuality at each station (newer trains server). */
  byStation?: (StationsRow & { station: string })[];
  /** Day by day (newer trains server; absent before it was deployed). */
  daily?: DailyRow[];
  /** The same at every station arrival (newer still). */
  dailyStops?: DailyRow[];
  /** Station arrivals by the Irish-time hour they were due (newer trains server). */
  byHour?: (RuleFigures & { hour: number; stops: number })[];
}
type DailyRow = RuleFigures & { date: string; service: string; trains: number; stops?: number };

/** One day's bar: null where no trains were recorded that day. */
export type Day = RuleFigures & { date: string; trains: number; stops?: number };

/** On time by one rule. The page only gets Irish Rail's (onTimePct); the other two are absent there. */
export const pct = (r: RuleFigures, rule: Rule) => (rule === 'irish' ? r.onTimePct : rule === 'swiss' ? (r.swissPct ?? null) : (r.euPct ?? null));

/** Rows the station and route tables rank. */
export type Ranked = RuleFigures & { label: string; trains: number; medianLateMin: number | null };
/** How many the station and route tables show. */
export const RANKED = 10;
/** Least punctual first (Irish Rail's rule), then the longer typical delay. */
export const byWorst = (a: Ranked, b: Ranked) => (a.onTimePct ?? 0) - (b.onTimePct ?? 0) || (b.medianLateMin ?? 0) - (a.medianLateMin ?? 0);
/** Most punctual first, then the shorter typical delay, then the busier. */
export const byBest = (a: Ranked, b: Ranked) => (b.onTimePct ?? 0) - (a.onTimePct ?? 0) || (a.medianLateMin ?? 0) - (b.medianLateMin ?? 0) || b.trains - a.trains;

export interface PunctualityData {
  /** Days the figures cover (as the server says). */
  days: number;
  /** When this page's copy was fetched (ISO). */
  fetchedAt: string;
  recorded: number;
  counted: number;
  excluded: number;
  stationArrivals: number;
  everyStation: RuleFigures & { stops: number; trains: number; avgLateMin: number | null };
  /** The least punctual routes, as many as the table shows. */
  worstRoutes: Ranked[];
  /** The most punctual routes (that run about daily), as many as the table shows; empty on an older trains server. */
  bestRoutes: Ranked[];
  /** The least and the most punctual stations (RANKED of each), for the station table. */
  stations: (Ranked & { stops: number })[];
  /** Stretches between neighbouring stations where the most minutes are lost (all trains together), most first. */
  stretches: { from: string; to: string; trains: number; avgMin: number; lostMin: number; lostSharePct: number | null }[];
  /** True when `stretches` is ranked by time lost per train (busy stretches only); false: by minutes lost in all (older trains server). */
  stretchesPerTrain: boolean;
  /** Station arrivals by the hour they were due, for the hours that have any; null on an older trains server. */
  byHour: (RuleFigures & { hour: number; stops: number })[] | null;
  /** The status-page rows: all trains, then each service, with a bar for each of the last DAYS days (oldest first). */
  strips: { label: string; figures: RuleFigures; trains: number; stops: number; days: Day[] }[];
  /** Irish Rail's notices over the last DAYS days (or 3, from the map's feed), newest first; null if they can't be had. */
  disruptions: Disruption[] | null;
  /** Whether the stats have day-by-day figures (newer trains server); without them the rows are plain bars. */
  hasDaily: boolean;
}

/** The last `n` Irish dates up to and including `now`'s, oldest first (YYYY-MM-DD). */
function lastDates(n: number, now: Date): string[] {
  // Count back by calendar date, not by 24 h (the day the clocks go back is 25 h long).
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Dublin' }).format(now).split('-').map(Number) as [number, number, number];
  return Array.from({ length: n }, (_, i) => new Date(Date.UTC(y, m - 1, d - (n - 1 - i))).toISOString().slice(0, 10));
}

const SERVICE_LABEL: Record<string, string> = { dart: 'DART', commuter: 'Commuter', intercity: 'Intercity' };
const short = (s: string) => s.replace(/^Dublin\s+/, '');
/** Routes need this many trains to be shown. */

/**
 * A stretch counts as real congestion when its bad days are clearly worse than
 * its typical day (a wide spread). Timetable quirks look different: nearly every
 * train "loses" the same minute or two there (a narrow spread), often paired with
 * a gain at the next stop, or the stretch is off the map.
 */

const ymd = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Dublin' }).format(new Date(iso));

function disruption(u: Notice, tracked: boolean): Disruption {
  return {
    id: u.id,
    title: u.title?.trim() || u.text,
    text: u.title ? u.text.trim() : '',
    url: u.url,
    at: u.at,
    date: ymd(u.at),
    minutes: !tracked ? undefined : u.until ? Math.max(0, Math.round((Date.parse(u.until) - Date.parse(u.at)) / 60_000)) : null,
    lines: (u.lines ?? []).map((l) => LINE_LABEL[l] ?? l),
  };
}

/**
 * Irish Rail often posts the same notice more than once (the news page, a
 * second copy, X), each at its own address. One per title and text per day,
 * keeping the earliest: when the problem was first announced.
 */
function dedupe(list: Disruption[]): Disruption[] {
  const key = (x: Disruption) => `${x.date}|${x.title}|${x.text}`.toLowerCase().replace(/\s+/g, ' ').trim();
  const first = new Map<string, Disruption>();
  for (const x of list) {
    const k = key(x);
    const had = first.get(k);
    if (!had || Date.parse(x.at) < Date.parse(had.at)) first.set(k, x);
  }
  return [...first.values()];
}

function shape(s: StatsResponse, fetchedAt: string, notices: { list: Notice[]; tracked: boolean } | null): PunctualityData {
  // The page only shows Irish Rail's rule: the Swiss and EU figures aren't sent to it (the data goes out with the page).
  const figures = (r: RuleFigures): RuleFigures => ({ onTimePct: r.onTimePct });
  const route = (r: RouteRow) => ({ label: `${short(r.origin)} to ${short(r.destination)}`, trains: r.trains, medianLateMin: r.stations.medianLateMin, ...figures(r.stations) });
  // Only the stations the tables can show: the least and the most punctual.
  const ends = <T extends Ranked>(list: T[]) => [...new Set([...[...list].sort(byWorst).slice(0, RANKED), ...[...list].sort(byBest).slice(0, RANKED)])];
  const dates = lastDates(DAYS, new Date(fetchedAt));
  const strip = (service: string): Day[] => dates.map((date) => {
    const d = (s.dailyStops ?? s.daily)?.find((x) => x.date === date && x.service === service);
    return d ? { date, trains: d.trains, stops: d.stops, ...figures(d) } : { date, trains: 0, onTimePct: null };
  });
  return {
    disruptions: notices && dedupe(notices.list.map((u) => disruption(u, notices.tracked))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)),
    hasDaily: !!(s.dailyStops ?? s.daily)?.length,
    strips: [
      { label: 'All trains', figures: figures(s.stations.overall), trains: s.stations.overall.trains, stops: s.stations.overall.stops, days: strip('all') },
      ...['dart', 'commuter', 'intercity'].flatMap((id) => {
        const r = s.stations.byService.find((x) => x.service === id);
        return r ? [{ label: SERVICE_LABEL[id]!, figures: figures(r), trains: r.trains, stops: r.stops, days: strip(id) }] : [];
      }),
    ],
    days: s.days ?? DAYS,
    fetchedAt,
    recorded: s.recorded,
    counted: s.counted,
    excluded: s.excluded.total,
    stationArrivals: s.stations.overall.stops,
    everyStation: { stops: s.stations.overall.stops, trains: s.stations.overall.trains, avgLateMin: s.stations.overall.avgLateMin, ...figures(s.stations.overall) },
    stretches: (s.segments?.busyWorstAverage ?? s.segments?.worst ?? []).map((r) => ({
      from: short(r.from), to: short(r.to), trains: r.trains, avgMin: r.avgGainMin, lostMin: r.lostMin, lostSharePct: r.lostSharePct ?? null,
    })),
    stretchesPerTrain: s.segments?.busyWorstAverage != null,
    byHour: s.byHour?.length ? s.byHour.map((r) => ({ hour: r.hour, stops: r.stops, ...figures(r) })) : null,
    stations: ends((s.byStation ?? []).map((r) => ({ label: short(r.station), stops: r.stops, trains: r.trains, medianLateMin: r.medianLateMin, ...figures(r) }))),
    worstRoutes: s.byRoute.map(route).sort(byWorst).slice(0, RANKED),
    bestRoutes: (s.bestRoutes ?? []).map(route).sort(byBest).slice(0, RANKED),
  };
}

/**
 * The stats, reused for an hour (Next.js refreshes them in the background after
 * that, so visitors never wait and the trains server is asked about once an hour).
 * Null if they can't be had right now.
 */
export async function getPunctuality(): Promise<PunctualityData | null> {
  const get = (url: string) => fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(15_000) })
    .then(async (r) => (r.ok ? ((await r.json()) as { updates: Notice[] }).updates : null))
    .catch(() => null);
  // The full history if the server has it, else the map's last 3 days (no clear times).
  const history = get(historyUrl()).then(async (list) => (list ? { list, tracked: true } : (await get(updatesUrl()).then((l) => (l ? { list: l, tracked: false } : null)))));
  try {
    const res = await fetch(statsUrl(), { next: { revalidate: 900 }, signal: AbortSignal.timeout(25_000) });
    if (!res.ok) return null;
    return shape((await res.json()) as StatsResponse, new Date().toISOString(), await history);
  } catch {
    return null;
  }
}

/** Today's share of stops on time (all trains), if there's a figure for it yet. */
