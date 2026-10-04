import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

type GovItemType = 'bill' | 'debate' | 'division' | 'question' | 'press_release' | 'cabinet';

type GovItem = {
  id: string;
  source: 'oireachtas' | 'govie';
  type: GovItemType;
  title: string;
  url: string;
  date: string;
  chamber: string | null;
  department: string | null;
  summary: string | null;
  slug: string | null;
  content: string | null;
};

type SourceStatus = { status: 'ok' | 'error'; count: number; error?: string; note?: string };

type GovDayFile = {
  date: string;
  generatedAt: string;
  sources: { oireachtas: SourceStatus; govie: SourceStatus };
  items: GovItem[];
};

type OireachtasHouse = { showAs: string };
// Identifies which oireachtas.ie URL slug (house code or committee code) a
// debate/division belongs to — distinct from `chamber`, which is just the
// display name.
type OireachtasHouseRef = { houseCode?: string; committeeCode?: string; chamberType?: string };
type OireachtasFormats = { xml?: { uri: string } };

type OireachtasDebateResult = {
  debateRecord: {
    uri: string;
    date: string;
    debateType?: string;
    chamber?: OireachtasHouse;
    house?: OireachtasHouseRef;
    formats?: OireachtasFormats;
    counts?: { debateSectionCount?: number; questionCount?: number; billCount?: number };
  };
};

type OireachtasDivisionResult = {
  division: {
    uri: string;
    outcome?: string;
    chamber?: OireachtasHouse;
    house?: OireachtasHouseRef;
    subject?: { showAs?: string };
  };
};

type OireachtasQuestionResult = {
  question: {
    uri: string;
    showAs?: string;
    house?: OireachtasHouse;
    to?: { showAs?: string };
  };
};

type OireachtasBillResult = {
  bill: {
    billNo: string;
    billYear: string;
    shortTitleEn?: string;
    longTitleEn?: string;
    events?: Array<{ event?: { eventURI?: string; chamber?: OireachtasHouse; showAs?: string } }>;
  };
};

const DATA_DIR = path.join(process.cwd(), 'public', 'data', 'gov');
const API_UA = 'jake.ie-gov-bot/1.0 (+https://jake.ie/gov/about)';
// gov.ie fronts requests with bot detection that rejects generic script UAs; a
// standard browser UA is required to get the server-rendered HTML back.
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

// data.oireachtas.ie/ie/oireachtas/... URIs are S3 object *prefixes*, not
// browsable pages (they 403/AccessDenied) — build the human-facing
// oireachtas.ie URL instead.
function oireachtasDebateSlug(house?: OireachtasHouseRef): string | null {
  if (!house) return null;
  return house.chamberType === 'committee' ? house.committeeCode || null : house.houseCode || null;
}

function resolveDate(): string {
  const arg = process.argv.find((a) => a.startsWith('--date='));
  if (arg) return arg.split('=')[1];
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Dublin' }).format(new Date());
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, '').trim();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const RETRYABLE_STATUSES = new Set([405, 408, 425, 429, 500, 502, 503, 504]);

// gov.ie sits behind AWS WAF, which can throttle bursty scraping (e.g. rapid
// manual backfills) with transient 4xx/5xx responses — back off and retry
// rather than failing the whole source on a blip.
async function fetchWithRetry(url: string, options: RequestInit, retries = 3): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await sleep(500 * 2 ** (attempt - 1));
    try {
      const res = await fetch(url, options);
      if (res.ok || !RETRYABLE_STATUSES.has(res.status)) return res;
      lastErr = new Error(`${url} -> HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function fetchJson<T>(url: string): Promise<{ results?: T[] }> {
  const res = await fetch(url, { headers: { 'User-Agent': API_UA, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

async function fetchOireachtas(date: string): Promise<{ items: GovItem[]; status: SourceStatus }> {
  const items: GovItem[] = [];
  try {
    const range = `date_start=${date}&date_end=${date}`;

    const debates = await fetchJson<OireachtasDebateResult>(
      `https://api.oireachtas.ie/v1/debates?${range}&limit=50`,
    );
    for (const r of debates.results ?? []) {
      const d = r.debateRecord;
      items.push({
        id: `oireachtas-debate-${d.uri}`,
        source: 'oireachtas',
        type: 'debate',
        title: `${d.chamber?.showAs ?? 'Oireachtas'} — ${d.debateType ?? 'Sitting'}`,
        url: (() => {
          const slug = oireachtasDebateSlug(d.house);
          return slug
            ? `https://www.oireachtas.ie/en/debates/debate/${slug}/${date}/`
            : d.formats?.xml?.uri ?? d.uri;
        })(),
        date,
        chamber: d.chamber?.showAs ?? null,
        department: null,
        summary: [
          d.counts?.debateSectionCount ? `${d.counts.debateSectionCount} sections` : null,
          d.counts?.questionCount ? `${d.counts.questionCount} questions` : null,
          d.counts?.billCount ? `${d.counts.billCount} bills` : null,
        ]
          .filter(Boolean)
          .join(', ') || null,
        slug: null,
        content: null,
      });
    }

    const divisions = await fetchJson<OireachtasDivisionResult>(
      `https://api.oireachtas.ie/v1/divisions?${range}&limit=50`,
    );
    for (const r of divisions.results ?? []) {
      const div = r.division;
      items.push({
        id: `oireachtas-division-${div.uri}`,
        source: 'oireachtas',
        type: 'division',
        title: div.subject?.showAs ?? 'Vote',
        // No reliable per-vote deep link on oireachtas.ie — point to that
        // day's debate record for the chamber it happened in instead.
        url: (() => {
          const slug = oireachtasDebateSlug(div.house);
          return slug ? `https://www.oireachtas.ie/en/debates/debate/${slug}/${date}/` : div.uri;
        })(),
        date,
        chamber: div.chamber?.showAs ?? null,
        department: null,
        summary: div.outcome ? `Outcome: ${div.outcome}` : null,
        slug: null,
        content: null,
      });
    }

    const questions = await fetchJson<OireachtasQuestionResult>(
      `https://api.oireachtas.ie/v1/questions?${range}&limit=150`,
    );
    for (const r of questions.results ?? []) {
      const q = r.question;
      items.push({
        id: `oireachtas-question-${q.uri}`,
        source: 'oireachtas',
        type: 'question',
        title: (q.showAs ?? 'Parliamentary question').trim(),
        url: `https://www.oireachtas.ie/en/debates/question/${date}/`,
        date,
        chamber: q.house?.showAs ?? null,
        department: q.to?.showAs ?? null,
        summary: null,
        slug: null,
        content: null,
      });
    }

    const bills = await fetchJson<OireachtasBillResult>(
      `https://api.oireachtas.ie/v1/legislation?${range}&limit=50`,
    );
    for (const r of bills.results ?? []) {
      const b = r.bill;
      const event = b.events?.[0]?.event;
      items.push({
        id: `oireachtas-bill-${b.billYear}-${b.billNo}-${event?.eventURI ?? date}`,
        source: 'oireachtas',
        type: 'bill',
        title: stripHtml(b.shortTitleEn || b.longTitleEn || `Bill ${b.billNo}/${b.billYear}`),
        // data.oireachtas.ie/ie/oireachtas/bill/... is an S3 object *prefix*,
        // not a browsable page (returns AccessDenied) — the human-facing bill
        // page lives on the main site.
        url: `https://www.oireachtas.ie/en/bills/bill/${b.billYear}/${b.billNo}/`,
        date,
        chamber: event?.chamber?.showAs ?? null,
        department: null,
        summary: event?.showAs ?? null,
        slug: null,
        content: null,
      });
    }

    return { items, status: { status: 'ok', count: items.length } };
  } catch (err) {
    return { items, status: { status: 'error', count: items.length, error: String(err) } };
  }
}

// Decoded so it matches what the [slug] route handler decodes it to before
// comparing (Next doesn't reliably decode non-ASCII percent-escapes itself).
function slugFromUrl(url: string): string {
  const pathname = new URL(url).pathname.replace(/\/+$/, '');
  const last = pathname.split('/').filter(Boolean).pop() ?? '';
  return decodeURIComponent(last);
}

const END_MARKER_RE = /^-*\s*ends?\.?\s*-*$/i;

// Article body lives inside .gi-layout-column-2-3 as a sequence of .rich-text
// paragraphs and h2/h3 subheadings, in document order. Headings are kept as
// "## text" blocks so the UI can render them distinctly; sign-off markers
// ("ENDS") and any heading left dangling with nothing under it (e.g. an
// empty "Notes for editors" section) are dropped.
async function fetchArticleContent(url: string): Promise<string | null> {
  try {
    const res = await fetchWithRetry(url, { headers: { 'User-Agent': BROWSER_UA } });
    if (!res.ok) return null;
    const $ = cheerio.load(await res.text());
    const blocks: Array<{ heading: boolean; text: string }> = [];
    $('.gi-layout-column-2-3')
      .find('.rich-text p, h2, h3')
      .each((_, el) => {
        const text = $(el).text().replace(/\s+/g, ' ').trim();
        if (!text || END_MARKER_RE.test(text)) return;
        blocks.push({ heading: el.tagName === 'h2' || el.tagName === 'h3', text });
      });
    while (blocks.length > 0 && blocks[blocks.length - 1].heading) blocks.pop();
    if (blocks.length === 0) return null;
    return blocks.map((b) => (b.heading ? `## ${b.text}` : b.text)).join('\n\n');
  } catch {
    return null;
  }
}

const GOVIE_TYPE_MAP: Record<string, GovItemType> = {
  'press release': 'press_release',
  speech: 'press_release',
};

async function fetchGovIeNews(date: string): Promise<{ items: GovItem[]; status: SourceStatus }> {
  const items: GovItem[] = [];
  const seen = new Set<string>();
  const MAX_PAGES = 8;

  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      if (page > 1) await sleep(400);
      const url = `https://www.gov.ie/en/publications/${page === 1 ? '' : `?page=${page}`}`;
      const res = await fetchWithRetry(url, { headers: { 'User-Agent': BROWSER_UA } });
      if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
      const $ = cheerio.load(await res.text());

      let matchedOnPage = 0;
      $('.gi-card[data-createdat]').each((_, el) => {
        const $el = $(el);
        if ($el.attr('data-createdat') !== date) return;
        matchedOnPage++;

        const link = $el.find('.gi-card-title a').first();
        const title = link.text().trim();
        const href = link.attr('href');
        if (!title || !href || seen.has(href)) return;

        const subheading = $el.find('.gi-card-subheading').text().replace(/\s+/g, ' ').trim();
        const parts = subheading.split(';').map((s) => s.trim()).filter(Boolean);
        const department = parts[1] ?? null;
        const typeLabel = (parts[2] ?? '').toLowerCase();
        const mappedType = GOVIE_TYPE_MAP[typeLabel];
        if (!mappedType) return; // skip collections/campaigns/other content we can't confidently classify

        seen.add(href);
        const isCabinet = /cabinet/i.test(title);
        items.push({
          id: `govie-${href}`,
          source: 'govie',
          type: isCabinet ? 'cabinet' : mappedType,
          title,
          url: href,
          date,
          chamber: null,
          department,
          summary: null,
          slug: slugFromUrl(href),
          content: null,
        });
      });

      // gov.ie's listing isn't strictly date-sorted, but matches cluster near the
      // front; once a page has no items for this date and we already found some,
      // stop paging rather than crawling all ~100 pages.
      if (matchedOnPage === 0 && items.length > 0) break;
    }

    // Fetch full body text for each matched item, one at a time with a short
    // gap, to avoid tripping the same WAF that throttles bursty page-listing
    // requests.
    for (const item of items) {
      await sleep(300);
      item.content = await fetchArticleContent(item.url);
    }

    return { items, status: { status: 'ok', count: items.length } };
  } catch (err) {
    return { items, status: { status: 'error', count: items.length, error: String(err) } };
  }
}

function loadExisting(date: string): GovDayFile | null {
  const p = path.join(DATA_DIR, `${date}.json`);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {
    return null;
  }
}

// Re-running a date (e.g. manual backfill) can legitimately fetch fewer items
// than before — gov.ie has no stable date filter, so old items can scroll
// past our page cap as newer content is published, and a transient error
// shouldn't erase a previously-successful pull either. Rather than silently
// overwriting good history with worse history, keep whatever was already on
// disk for a source that regresses, and say so via `note`.
function resolveSource(
  source: 'oireachtas' | 'govie',
  fresh: { items: GovItem[]; status: SourceStatus },
  existing: GovDayFile | null,
): { items: GovItem[]; status: SourceStatus } {
  if (!existing) return fresh;
  const oldItems = existing.items.filter((i) => i.source === source);
  const oldStatus = existing.sources[source];
  const regressed =
    fresh.status.status === 'error' ||
    (oldStatus?.status === 'ok' && oldItems.length > 0 && fresh.items.length < oldItems.length);
  if (!regressed) return fresh;
  return {
    items: oldItems,
    status: { ...oldStatus, note: 'kept from a previous run — latest fetch found fewer/no items' },
  };
}

async function main() {
  const date = resolveDate();
  const existing = loadExisting(date);
  const [oireachtasFresh, govieFresh] = await Promise.all([fetchOireachtas(date), fetchGovIeNews(date)]);
  const oireachtas = resolveSource('oireachtas', oireachtasFresh, existing);
  const govie = resolveSource('govie', govieFresh, existing);
  const items = [...oireachtas.items, ...govie.items];

  const payload = {
    date,
    generatedAt: new Date().toISOString(),
    sources: {
      oireachtas: oireachtas.status,
      govie: govie.status,
    },
    items,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, `${date}.json`), JSON.stringify(payload, null, 2));

  const indexPath = path.join(DATA_DIR, 'index.json');
  let index: { dates: string[] } = { dates: [] };
  if (fs.existsSync(indexPath)) {
    index = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
  }
  if (!index.dates.includes(date)) {
    index.dates.push(date);
    index.dates.sort((a, b) => (a < b ? 1 : -1));
  }
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2));

  console.log(
    `gov: wrote ${items.length} items for ${date} ` +
      `(oireachtas: ${oireachtas.status.status}/${oireachtas.status.count}, ` +
      `govie: ${govie.status.status}/${govie.status.count})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
