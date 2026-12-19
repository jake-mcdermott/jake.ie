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
interface RuleFigures { onTimePct: number | null; swissPct: number | null; euPct?: number | null }
interface Row extends RuleFigures { trains: number; medianLateMin: number | null; p90LateMin: number | null }
interface StationsRow extends RuleFigures { stops: number; trains: number; avgLateMin: number | null; medianLateMin: number | null; p90LateMin: number | null }
interface RouteRow extends Row { origin: string; destination: string; stations: StationsRow }
interface Segment { from: string; to: string; fromNode: string | null; toNode: string | null; trains: number; avgGainMin: number; medianGainMin: number; p90GainMin: number; lostMin: number; lostSharePct?: number }

/** The parts of /api/stats this page reads. */
interface StatsResponse {
  days?: number;
  since: string;
  recorded: number;
  counted: number;
  excluded: { total: number };
  overall: Row;
  byService: (Row & { service: string })[];
  byRoute: RouteRow[];
  /** Most punctual routes first; absent on an older trains server. */
  bestRoutes?: RouteRow[];
  /** Stations left out because the feed only repeats the timetable there; absent on an older trains server. */
  timetableOnly?: string[];
  stations: { overall: StationsRow; byService: (StationsRow & { service: string })[] };
  /** busyWorstAverage: absent on an older trains server. */
  segments?: { worst: Segment[]; busyWorstAverage?: Segment[]; busyTrains?: number };
  recent?: { date: string; code: string; service: string; origin: string | null; destination: string | null; originTime: string; measuredAt: string | null; lateMin: number | null }[];
  /** Punctuality at each station (newer trains server). */
  byStation?: (StationsRow & { station: string })[];
  /** Arriving in the city centre, by origin (newer trains server). */
  intoCity?: (StationsRow & { origin: string; arrives: string })[];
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

/** On time by one rule, from a row that has all three. */
export const pct = (r: RuleFigures, rule: Rule) => (rule === 'irish' ? r.onTimePct : rule === 'swiss' ? r.swissPct : (r.euPct ?? null));

export interface PunctualityData {
  /** Days the figures cover (as the server says). */
  days: number;
  since: string;
  /** When this page's copy was fetched (ISO). */
  fetchedAt: string;
  recorded: number;
  counted: number;
  excluded: number;
  stationArrivals: number;
  overall: Row;
  everyStation: StationsRow;
  services: (RuleFigures & { label: string; trains: number })[];
  /** Routes into Dublin's terminals: on time along the way vs at the end. */
  /** Arriving in Dublin city centre, by where the train started. */
  intoDublin: (RuleFigures & { from: string; arrives: string; trains: number; medianLateMin: number | null })[];
  /** The least punctual routes (the trains server sends its worst 15). */
  worstRoutes: (RuleFigures & { label: string; trains: number; medianLateMin: number | null; p90LateMin: number | null })[];
  /** Stations left out of every figure: Irish Rail's feed only repeats the timetable there. */
  timetableOnly: string[];
  /** Most punctual routes (that run about daily); empty on an older trains server. */
  bestRoutes: (RuleFigures & { label: string; trains: number; medianLateMin: number | null; p90LateMin: number | null })[];
  /** Every station with enough arrivals (the page sorts and shows the worst). */
  stations: (RuleFigures & { label: string; stops: number; trains: number; medianLateMin: number | null; p90LateMin: number | null })[];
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
  /** The latest trains recorded. */
  recent: { code: string; label: string; service: string; time: string; lateMin: number | null; at: string | null }[];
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
  const figures = (r: RuleFigures): RuleFigures => ({ onTimePct: r.onTimePct, swissPct: r.swissPct, euPct: r.euPct ?? null });
  const dates = lastDates(DAYS, new Date(fetchedAt));
  const strip = (service: string): Day[] => dates.map((date) => {
    const d = (s.dailyStops ?? s.daily)?.find((x) => x.date === date && x.service === service);
    return d ? { date, trains: d.trains, stops: d.stops, ...figures(d) } : { date, trains: 0, onTimePct: null, swissPct: null, euPct: null };
  });
  return {
    disruptions: notices && dedupe(notices.list.map((u) => disruption(u, notices.tracked))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)),
    hasDaily: !!(s.dailyStops ?? s.daily)?.length,
    recent: (s.recent ?? []).slice(0, 10).map((r) => ({
      code: r.code,
      label: `${short(r.origin ?? '?')} to ${short(r.destination ?? '?')}`,
      service: SERVICE_LABEL[r.service] ?? r.service,
      time: r.originTime,
      lateMin: r.lateMin,
      at: r.measuredAt ? short(r.measuredAt) : null,
    })),
    strips: [
      { label: 'All trains', figures: figures(s.stations.overall), trains: s.stations.overall.trains, stops: s.stations.overall.stops, days: strip('all') },
      ...['dart', 'commuter', 'intercity'].flatMap((id) => {
        const r = s.stations.byService.find((x) => x.service === id);
        return r ? [{ label: SERVICE_LABEL[id]!, figures: figures(r), trains: r.trains, stops: r.stops, days: strip(id) }] : [];
      }),
    ],
    days: s.days ?? DAYS,
    since: s.since,
    fetchedAt,
    recorded: s.recorded,
    counted: s.counted,
    excluded: s.excluded.total,
    stationArrivals: s.stations.overall.stops,
    overall: s.overall,
    everyStation: s.stations.overall,
    services: ['dart', 'commuter', 'intercity'].flatMap((id) => {
      const r = s.byService.find((x) => x.service === id);
      return r ? [{ label: SERVICE_LABEL[id]!, trains: r.trains, ...figures(r) }] : [];
    }),
    intoDublin: (s.intoCity ?? []).map((r) => ({ from: short(r.origin), arrives: short(r.arrives), trains: r.trains, medianLateMin: r.medianLateMin, ...figures(r) })),
    stretches: (s.segments?.busyWorstAverage ?? s.segments?.worst ?? []).map((r) => ({
      from: short(r.from), to: short(r.to), trains: r.trains, avgMin: r.avgGainMin, lostMin: r.lostMin, lostSharePct: r.lostSharePct ?? null,
    })),
    stretchesPerTrain: s.segments?.busyWorstAverage != null,
    byHour: s.byHour?.length ? s.byHour.map((r) => ({ hour: r.hour, stops: r.stops, ...figures(r) })) : null,
    stations: (s.byStation ?? []).map((r) => ({ label: short(r.station), stops: r.stops, trains: r.trains, medianLateMin: r.medianLateMin, p90LateMin: r.p90LateMin, ...figures(r) })),
    worstRoutes: s.byRoute.map((r) => ({ label: `${short(r.origin)} to ${short(r.destination)}`, trains: r.trains, medianLateMin: r.stations.medianLateMin, p90LateMin: r.stations.p90LateMin, ...figures(r.stations) })),
    timetableOnly: s.timetableOnly ?? [],
    bestRoutes: (s.bestRoutes ?? []).map((r) => ({ label: `${short(r.origin)} to ${short(r.destination)}`, trains: r.trains, medianLateMin: r.stations.medianLateMin, p90LateMin: r.stations.p90LateMin, ...figures(r.stations) })),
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
export function todayPct(data: PunctualityData, rule: Rule = 'irish'): number | null {
  const days = data.strips[0]?.days ?? [];
  const last = days[days.length - 1];
  return data.hasDaily && last && last.trains ? pct(last, rule) : null;
}
