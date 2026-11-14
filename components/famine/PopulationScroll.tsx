'use client';

import { useEffect, useRef, useState } from 'react';
import { CABIN_SHARE_1841, CENSUS_1841, COUNTIES_1841, FAMILIES_1841, HOLDINGS_1841, IRELAND_1841, LAND_1870, POTATO, RELIGION_1834, UK_1841, PEOPLE_PER_SQUARE, PICTURES, splitSquares, type Picture } from './data';
import { BREAKDOWNS, share, unitCount, type Breakdown } from './breakdowns';
import styles from './famine.module.css';

/** Squares in 1841: one per PEOPLE_PER_SQUARE people. */
const N = Math.round(CENSUS_1841.total / PEOPLE_PER_SQUARE);
/** The most groups any breakdown has: the block leaves room for that many labelled gaps. */
const MAX_GROUPS = Math.max(...BREAKDOWNS.map((b) => b.groups.length));
/** Squares per group for each breakdown (those taking part; adds up to its squares, or N). */
const BAND_COUNTS = BREAKDOWNS.map((b) => splitSquares(b.squares ?? N, b.groups.map((g) => g.value)));

/**
 * Each group's colour, as a CSS variable (set per theme in famine.module.css).
 * Religion: muted green and oranges. The rest: greys, with the most exposed
 * group picked out in a warm brick colour.
 */
function groupVars(b: Breakdown): string[] {
  if (b.colours === 'religion') return ['--f-g0', '--f-g1', '--f-g2', '--f-g3'];
  let grey = 0;
  return b.groups.map((_, i) => (i === b.hot ? '--f-hot' : `--f-s${grey++}`));
}
const BAND_VARS = BREAKDOWNS.map(groupVars);

/** "#rgb"/"#rrggbb" → [r, g, b]; anything else → null. */
function rgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1]!.length === 3 ? m[1]!.replace(/./g, (c) => c + c) : m[1]!;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
/** Part way from colour a to colour b. */
function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b);
  if (!x || !y) return t < 0.5 ? a : b;
  return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * t)).join(',')})`;
}

/** For the note on the county map. */
const CORK = COUNTIES_1841.find((c) => c.name === 'Cork')!;
const DUBLIN = COUNTIES_1841.find((c) => c.name === 'Dublin')!;
const BY_SIZE = [...COUNTIES_1841].sort((a, b) => b.people - a.people);
const TOP5 = BY_SIZE.slice(0, 5);
const TOP5_PCT = Math.round((100 * TOP5.reduce((a, c) => a + c.people, 0)) / CENSUS_1841.total);
/** Squares per county, in COUNTIES_1841 order (adds up to N). */
const COUNTY_COUNTS = splitSquares(N, COUNTIES_1841.map((c) => c.people));
/**
 * The four classes of house the 1841 census sorted every family into, best
 * first; the last, the one-room mud cabin, in red. Each county's squares split
 * between them at its province's rate, and the whole island's are those added up.
 */
const TYPES = [
  { name: 'First class', what: 'the big house' },
  { name: 'Second class', what: 'the good farmhouse' },
  { name: 'Third class', what: 'the mud cottage' },
  { name: 'Fourth class', what: 'the one-room mud cabin' },
];
const TYPE_VARS = ['--f-s0', '--f-s1', '--f-s2', '--f-poor'];
const COUNTY_TYPE_COUNTS = COUNTY_COUNTS.map((n, c) => splitSquares(n, FAMILIES_1841[COUNTIES_1841[c]!.province]));
const TYPE_COUNTS = TYPES.map((_, k) => COUNTY_TYPE_COUNTS.reduce((a, cs) => a + cs[k]!, 0));
/** Each class's share of all families on the island (the census's own figures). */
const ALL_FAMILIES = TYPES.map((_, k) => Object.values(FAMILIES_1841).reduce((a, v) => a + v[k]!, 0));
const typePct = (k: number) => Math.round((100 * ALL_FAMILIES[k]!) / ALL_FAMILIES.reduce((a, b) => a + b, 0));
/** Share of farm holdings (over an acre) of each size, 1841. */
const holdPct = (i: number) => Math.round((100 * HOLDINGS_1841.sizes[i]!) / HOLDINGS_1841.sizes.reduce((a, b) => a + b, 0));
/**
 * Each class of house, in the same few words each time so they compare: the
 * home (the census's own definition), who lived there, their land, their food
 * and money, and what a failed potato crop would mean for them.
 */
const TYPE_NOTES: { head: string; lines: [string, string][] }[] = [
  { head: 'The big house', lines: [
    ['Home', 'Any house better than a good farmhouse, from a merchant\u2019s town house to a country mansion.'],
    ['Who', 'Landowners and gentry, clergy, doctors and lawyers, and the better-off in the towns.'],
    ['Land', 'A small number of families owned almost all of it, and let it out in farms. Many lived in England and collected their rents through agents.'],
    ['Faith', `Mostly Church of Ireland, the state church, in a country ${Math.round(RELIGION_1834.groups[0]!.pct)}% Catholic.`],
    ['If the potato failed', 'Their rents would dry up. Some gave relief; others cleared their land of tenants.'],
  ] },
  { head: 'The good farmhouse', lines: [
    ['Home', 'Five to nine rooms with windows; in a town, a house on a small street.'],
    ['Who', 'Strong farmers, shopkeepers and tradesmen.'],
    ['Land', `Farms of 30 acres or more, but only ${holdPct(3)}% of farms were that big.`],
    ['Food and money', 'Oats, milk, butter and some meat as well as potatoes; cattle, butter and grain to sell.'],
    ['If the potato failed', 'Hard years, but with grain, stock and savings to fall back on.'],
  ] },
  { head: 'The mud cottage', lines: [
    ['Home', 'Still built of mud, but with two to four rooms and windows.'],
    ['Who', 'Small farmers, and the better-off labourers.'],
    ['Land', `A few acres on a short lease, or none. ${holdPct(0)}% of farms were under five acres, and ${holdPct(1)}% five to fifteen.`],
    ['Food and money', 'They grew oats or barley and raised a pig to pay the rent, and lived on the potatoes.'],
    ['If the potato failed', 'Eat the seed potatoes, sell the pig, and still owe the rent.'],
  ] },
  { head: 'The one-room mud cabin', lines: [
    ['Home', 'Mud walls and a single room.'],
    ['Who', 'Labourers and cottiers, who paid for a cabin and a patch of potato ground with their work.'],
    ['Land', 'A patch of ground rented for one season, or none at all.'],
    ['Food', `Potatoes, and little else: ${POTATO.poundsPerDay[0]} to ${POTATO.poundsPerDay[1]} pounds a day for a grown man, mostly the one variety, the ${POTATO.variety}.`],
    ['If the potato failed', 'No savings, no stock, no land to sell. Nothing between them and hunger.'],
  ] },
];
/**
 * The 750 families who owned half the land (1870), in squares: at the average
 * size of a family in 1841, about four.
 */
const FAMILY_SIZE = CENSUS_1841.total / Object.values(FAMILIES_1841).flat().reduce((a, b) => a + b, 0);
const LORD_PEOPLE = Math.round((LAND_1870.halfTheIslandFamilies * FAMILY_SIZE) / 100) * 100;
const LORD_SQUARES = Math.max(1, Math.round(LORD_PEOPLE / PEOPLE_PER_SQUARE));
const cabinPct = (prov: keyof typeof CABIN_SHARE_1841) => Math.round(100 * CABIN_SHARE_1841[prov]);

/**
 * When each thing happens, in screens scrolled (the section is SCREENS + 1
 * screens tall), turned into progress through the section (0-1).
 */
const BAND_START = 20.6; // screens: the first breakdown (religion) begins
const BAND_EVERY = 1.9; // screens between breakdowns
const SCREENS = BAND_START + BAND_EVERY * BREAKDOWNS.length + 0.3;
const when = (a: number, b: number) => [a / SCREENS, b / SCREENS] as const;
const INTRO_OUT = when(0.035, 0.24); // title and "scroll" fade away
const CAPTION_OUT = when(0.28, 0.45); // "This square is 1,000 people" goes
const GROW = when(0.49, 3.0); // the squares fill in
const PAN = when(0.4, 1.1); // and move from under the title to the block's place
// Then the camera pulls back: Ireland beside the rest of the United Kingdom, and back again.
const UK_OUT = when(4.2, 4.9);
const UK_BACK = when(6.0, 6.5);
// First what kind of people they were, then where they lived:
const TYPES_MOVE = when(6.5, 7.2); // the block splits into the four classes of house
const TYPE_LABELS = when(7.0, 7.4);
/** One class at a time is picked out (the rest dimmed), each with its note. */
const FOCUS_START = 8.0, FOCUS_EVERY = 1.7;
const COUNTY = when(15.2, 16.0); // the squares move into their counties on a map, keeping their colours
const COUNTY_LABELS = when(15.8, 16.2); // and the county names appear
const BARS = when(17.2, 18.1); // the counties line up as a ranked bar chart
const BAR_LABELS = when(17.9, 18.3); // with their names and numbers
const LORDS = when(19.2, 19.7); // everything dims but a few squares: the families who owned half the land
/** Where the fixed steps sit down the section (svh). */
const STEP_AT = {
  uk: 520,
  types: 690,
  focus: TYPES.map((_, k) => Math.round((FOCUS_START + FOCUS_EVERY * k) * 100 + 30)),
  where: 1520,
  map: 1650,
  ranked: 1860,
  lords: 2020,
};
// Then who they were: one breakdown after another, each a move into new bands and its labels.
const BAND_MOVE = BREAKDOWNS.map((_, k) => when(BAND_START + BAND_EVERY * k, BAND_START + BAND_EVERY * k + 0.9));
const BAND_LABELS = BREAKDOWNS.map((_, k) => when(BAND_START + BAND_EVERY * k + 0.7, BAND_START + BAND_EVERY * k + 1.1));
/** Where a breakdown's two captions sit down the section (svh), timed against its move. */
const captionAt = (k: number, which: 0 | 1) => Math.round((BAND_START + BAND_EVERY * k) * 100 + (which ? 150 : 40));
export const SECTION_SVH = Math.round((SCREENS + 1) * 100);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Moves between layouts (into counties, into bars, into the religion bands)
 * aren't done in lockstep: each square sets off at its own moment (a fixed
 * per-square delay, up to STAGGER of the way through), takes the rest of the
 * time to arrive, eases in and out, and travels on a slight curve, bending
 * left or right. Like a crowd making its way to its places.
 */
const STAGGER = 0.5;
const CURVE = 0.14; // how far a path bows out, as a share of its length
const DELAY = Float32Array.from({ length: N }, (_, i) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; // a fixed shuffle, the same on every load
  return x - Math.floor(x);
});
const between = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const fmt = new Intl.NumberFormat('en-IE');
const millions = (people: number) => `${(people / 1e6).toFixed(people < 1e6 ? 2 : 1)} million`;
/** Space above each group, for its label (CSS px). */
const LABEL_GAP = 30;

interface Grid {
  cols: number;
  /** Square size and spacing once it's all in (CSS px). */
  size: number;
  pitch: number;
  /** The finished block: its top-left, size and centre. */
  x0: number; y0: number; gw: number; gh: number;
  cx: number; cy: number;
  /** Square centres, in the order they fill in: outward from the middle. */
  xs: Float32Array;
  ys: Float32Array;
  /** Each square's place reading the block row by row (decides its group). */
  rowMajor: Int32Array;
}

interface Bands {
  size: number;
  /** Each square's centre in its band (same order as Grid.xs); NaN: not taking part, fades away. */
  xs: Float32Array;
  ys: Float32Array;
  /** Each square's group (255: not taking part). */
  group: Uint8Array;
  /** Where each group's label goes: left edge and the top of its band. */
  labels: { x: number; top: number }[];
}

/**
 * Where the finished block sits. Not the whole screen: on a wide screen it
 * takes the left half, leaving the right for words and labels; on a phone a
 * band across the middle, with room above and below.
 */
function blockArea(w: number, h: number) {
  return w >= 900
    ? { x: w * 0.04, y: h * 0.14, w: w * 0.44, h: h * 0.66 }
    : { x: 20, y: h * 0.2, w: w - 40, h: h * 0.5 };
}

/**
 * All N squares in a rectangle that fits the block area. Ranked by distance
 * from the middle, so the first square is the centre one and the rest grow
 * outward from it. Sized to leave room for the split that comes later (a
 * labelled gap per group, and a part-row each), so the bands are exactly as
 * wide as the block and the squares only slide down into them.
 */
function layoutGrid(w: number, h: number): Grid {
  const box = blockArea(w, h);
  const G = MAX_GROUPS;
  const roomH = box.h - LABEL_GAP * G;
  const cols = Math.max(1, Math.round(Math.sqrt((N * box.w) / roomH)));
  const rows = Math.ceil(N / cols);
  const pitch = Math.min(box.w / cols, roomH / (rows + G - 1));
  const size = pitch * 0.76;
  const gw = cols * pitch, gh = rows * pitch;
  const x0 = box.x + (box.w - gw) / 2, y0 = box.y + (box.h - gh) / 2;
  const cells: { i: number; x: number; y: number; d: number; a: number }[] = [];
  for (let i = 0; i < N; i++) {
    // Row by row, left to right (the last row part-filled from the left), so
    // each square keeps its column when the block later splits into bands.
    const r = Math.floor(i / cols), c = i % cols;
    const x = x0 + (c + 0.5) * pitch, y = y0 + (r + 0.5) * pitch;
    const dx = x - (x0 + gw / 2), dy = y - (y0 + gh / 2);
    cells.push({ i, x, y, d: dx * dx + dy * dy, a: Math.atan2(dy, dx) });
  }
  cells.sort((p, q) => p.d - q.d || p.a - q.a);
  return {
    cols, size, pitch, x0, y0, gw, gh, cx: x0 + gw / 2, cy: y0 + gh / 2,
    xs: Float32Array.from(cells, (c) => c.x), ys: Float32Array.from(cells, (c) => c.y),
    rowMajor: Int32Array.from(cells, (c) => c.i),
  };
}

/**
 * A breakdown: the block's squares sorted into bands, one per group, same
 * width as the block, left-aligned, a labelled gap above each. Reading the
 * block row by row, the first squares go to the first group, the next to the
 * second and so on. A group that begins partway along a row: the squares on
 * that first part-row move to the end of its band, and every other square
 * keeps its column. Squares past `counts`' total (a breakdown counting
 * something other than people: farms) take no part, and fade away.
 */
function layoutBands(w: number, h: number, g: Grid, counts: number[]): Bands {
  const box = blockArea(w, h);
  const firstCol: number[] = [];
  let at = 0;
  for (const n of counts) { firstCol.push(at % g.cols); at += n; }
  const taking = at;
  const rowsOf = counts.map((n) => Math.ceil(n / g.cols));
  const allRows = rowsOf.reduce((a, b) => a + b, 0);
  const pitch = g.pitch; // the block was sized for this
  const height = allRows * pitch + LABEL_GAP * counts.length;
  const x0 = g.x0 + (g.gw - g.cols * pitch) / 2;
  let top = box.y + (box.h - height) / 2;
  const starts: number[] = [], labels: Bands['labels'] = [];
  let first = 0;
  for (let k = 0; k < counts.length; k++) {
    starts.push(first);
    labels.push({ x: x0, top });
    top += LABEL_GAP + rowsOf[k]! * pitch;
    first += counts[k]!;
  }
  const xs = new Float32Array(N), ys = new Float32Array(N), group = new Uint8Array(N);
  for (let r = 0; r < N; r++) {
    const j = g.rowMajor[r]!;
    if (j >= taking) { xs[r] = NaN; ys[r] = NaN; group[r] = 255; continue; }
    let k = counts.length - 1;
    while (k > 0 && j < starts[k]!) k--;
    // Its place in the group, then in the left-aligned band.
    const n = counts[k]!, fc = firstCol[k]!;
    const head = fc > 0 ? Math.min(g.cols - fc, n) : 0; // squares on the group's first part-row
    const pos = j - starts[k]!;
    const idx = pos < head ? n - head + pos : pos - head;
    xs[r] = x0 + ((idx % g.cols) + 0.5) * pitch;
    ys[r] = labels[k]!.top + LABEL_GAP + (Math.floor(idx / g.cols) + 0.5) * pitch;
    group[r] = k;
  }
  return { size: pitch * 0.76, xs, ys, group, labels };
}

interface Counties {
  size: number;
  /** Each square's centre in its county (same order as Grid.xs). */
  xs: Float32Array;
  ys: Float32Array;
  /** Each county's cluster: top-left, size (CSS px). */
  boxes: { x: number; y: number; w: number; h: number }[];
  /** Each square's county, and its place among that county's squares. */
  county: Uint8Array;
  nth: Int32Array;
}

interface Bars {
  size: number;
  /** Each square's centre in its county's bar (same order as Grid.xs). */
  xs: Float32Array;
  ys: Float32Array;
  /** Per county (COUNTIES_1841 order): where its bar's name and number go. */
  rows: { nameRight: number; mid: number; end: number }[];
}

/**
 * The counties as a horizontal bar chart, biggest first. Each bar is that
 * county's own squares, a few squares tall, filling down then along, so it
 * grows left to right; the name sits left of the bar and the number past its
 * end. The bar thickness (in squares) is whichever lets the squares be
 * biggest while the whole chart fits.
 */
function layoutBars(w: number, h: number, counties: Counties): Bars {
  const wide = w >= 900;
  const area = wide ? { x: w * 0.03, y: h * 0.07, w: w * 0.47, h: h * 0.86 } : { x: 12, y: h * 0.09, w: w - 24, h: h * 0.8 };
  const nameW = wide ? 120 : 92, numW = wide ? 64 : 40;
  const ranked = COUNTY_COUNTS.map((n, i) => ({ n, i })).sort((a, b) => b.n - a.n);
  const most = ranked[0]!.n, count = ranked.length;
  const gapOf = (tall: number) => Math.max(1, tall * 0.45); // between bars, in squares
  let pitch = 0, tall = 1;
  for (let t = 1; t <= 8; t++) {
    const byH = area.h / (count * t + (count - 1) * gapOf(t));
    const byW = (area.w - nameW - numW - 12) / Math.ceil(most / t);
    if (Math.min(byH, byW) > pitch) { pitch = Math.min(byH, byW); tall = t; }
  }
  const gap = gapOf(tall) * pitch;
  const x0 = area.x + nameW + 8;
  const top0 = area.y + (area.h - (count * tall * pitch + (count - 1) * gap)) / 2;
  const tops: number[] = new Array(COUNTY_COUNTS.length);
  const rows: Bars['rows'] = new Array(COUNTY_COUNTS.length);
  ranked.forEach(({ n, i }, k) => {
    tops[i] = top0 + k * (tall * pitch + gap);
    rows[i] = { nameRight: x0 - 8, mid: tops[i]! + (tall * pitch) / 2, end: x0 + Math.ceil(n / tall) * pitch + 6 };
  });
  const xs = new Float32Array(N), ys = new Float32Array(N);
  for (let r = 0; r < N; r++) {
    const c = counties.county[r]!, q = counties.nth[r]!;
    xs[r] = x0 + (Math.floor(q / tall) + 0.5) * pitch;
    ys[r] = tops[c]! + ((q % tall) + 0.5) * pitch;
  }
  return { size: pitch * 0.76, xs, ys, rows };
}

/** Where the county map goes: most of the screen, still clear of the words. */
function mapArea(w: number, h: number) {
  return w >= 900
    ? { x: w * 0.03, y: h * 0.08, w: w * 0.46, h: h * 0.85 }
    : { x: 16, y: h * 0.1, w: w - 32, h: h * 0.72 };
}

/**
 * Ireland as clusters of squares: each county a near-square block of its own
 * squares, placed roughly where the county is and nudged apart until none
 * overlap. Worked out in "slots" (one square's spacing), then scaled to fit.
 */
function layoutCounties(w: number, h: number, g: Grid, types: Bands): Counties {
  const area = mapArea(w, h);
  const GAP = 3; // slots between clusters
  const LABEL = w >= 900 ? 5 : 4; // slots below each cluster for its name
  const sizes = COUNTY_COUNTS.map((n) => {
    const cols = Math.ceil(Math.sqrt(n));
    return { cols, w: cols, h: Math.ceil(n / cols) };
  });
  const total = sizes.reduce((a, s) => a + (s.w + GAP) * (s.h + GAP + LABEL), 0);
  // Rough map position (a simple projection, good enough to seed the layout).
  const proj = COUNTIES_1841.map((c) => ({ x: (c.lon + 10.6) * 0.6, y: 55.45 - c.lat }));
  const k = Math.sqrt((1.7 * total) / (3.1 * 4.1));
  const seed = proj.map((p) => ({ x: p.x * k, y: p.y * k }));
  const pos = seed.map((p, i) => ({ x: p.x - sizes[i]!.w / 2, y: p.y - sizes[i]!.h / 2 }));
  for (let step = 0; step < 600; step++) {
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const a = pos[i]!, b = pos[j]!, sa = sizes[i]!, sb = sizes[j]!;
      const ox = Math.min(a.x + sa.w + GAP, b.x + sb.w + GAP) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + sa.h + GAP + LABEL, b.y + sb.h + GAP + LABEL) - Math.max(a.y, b.y);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) { const d = (a.x < b.x ? -ox : ox) / 2; a.x += d; b.x -= d; }
      else { const d = (a.y < b.y ? -oy : oy) / 2; a.y += d; b.y -= d; }
    }
    // A gentle pull back towards where each county really is.
    if (step < 500) pos.forEach((p, i) => { p.x += (seed[i]!.x - sizes[i]!.w / 2 - p.x) * 0.02; p.y += (seed[i]!.y - sizes[i]!.h / 2 - p.y) * 0.02; });
  }
  const minX = Math.min(...pos.map((p) => p.x)), minY = Math.min(...pos.map((p) => p.y));
  const maxX = Math.max(...pos.map((p, i) => p.x + sizes[i]!.w)), maxY = Math.max(...pos.map((p, i) => p.y + sizes[i]!.h + LABEL));
  const pitch = Math.min(area.w / (maxX - minX), area.h / (maxY - minY), g.pitch * 1.6);
  const ox = area.x + (area.w - (maxX - minX) * pitch) / 2, oy = area.y + (area.h - (maxY - minY) * pitch) / 2;
  const boxes = pos.map((p, i) => ({
    x: ox + (p.x - minX) * pitch, y: oy + (p.y - minY) * pitch, w: sizes[i]!.w * pitch, h: sizes[i]!.h * pitch,
  }));

  // Which squares go to which county: each class's squares in reading order
  // of where they are now (the class bands), and the counties in reading order
  // of the map, handed out in turn, so neighbours travel together. In each
  // county the classes stack best first, so the mud cabins fill the bottom.
  const pools = TYPES.map((_, k) => Array.from({ length: N }, (_, r) => r)
    .filter((r) => types.group[r] === k)
    .sort((a, b) => types.ys[a]! - types.ys[b]! || types.xs[a]! - types.xs[b]!));
  const taken = TYPES.map(() => 0);
  const order = boxes.map((b, i) => i).sort((a, b) => boxes[a]!.y - boxes[b]!.y || boxes[a]!.x - boxes[b]!.x);
  const xs = new Float32Array(N), ys = new Float32Array(N);
  const county = new Uint8Array(N), nth = new Int32Array(N);
  for (const c of order) {
    const b = boxes[c]!, cols = sizes[c]!.cols;
    let q = 0;
    COUNTY_TYPE_COUNTS[c]!.forEach((n, k) => {
      for (let j = 0; j < n; j++, q++) {
        const r = pools[k]![taken[k]!++]!;
        xs[r] = b.x + ((q % cols) + 0.5) * pitch;
        ys[r] = b.y + (Math.floor(q / cols) + 0.5) * pitch;
        county[r] = c; nth[r] = q;
      }
    });
  }
  return { size: pitch * 0.76, xs, ys, boxes, county, nth };
}

/** The United Kingdom in 1841, one block per country, Ireland first; one square per 1,000 people. */
const UK_BLOCKS = [
  { name: 'Ireland', people: CENSUS_1841.total, colour: '--f-ie', flag: 'ireland' },
  { name: 'Scotland', people: UK_1841.scotland, colour: '--f-scot', flag: 'scotland' },
  { name: 'England and Wales', people: UK_1841.englandWales, colour: '--f-eng', flag: 'england' },
];
const UK_TOTAL = UK_BLOCKS.reduce((a, b) => a + b.people, 0);
const ukPct = (people: number) => Math.round((100 * people) / UK_TOTAL);

interface UkView {
  /** How much the block shrinks to fit the three. */
  k: number;
  /** Each block: top-left, columns and rows (CSS px; Ireland's is the 1841 block itself, scaled). */
  blocks: { x: number; y: number; cols: number; rows: number }[];
  pitch: number;
  /** Labels: left and top per block. */
  labels: { x: number; y: number }[];
}

/**
 * Ireland's block shrunk and set beside Scotland's and England and Wales's, at
 * the same scale. On a wide screen side by side, all the same height, so their
 * widths compare; on a phone stacked, all the same width.
 */
function layoutUk(w: number, h: number, g: Grid): UkView {
  const wide = w >= 900;
  const rows0 = Math.ceil(N / g.cols);
  const counts = UK_BLOCKS.map((b) => Math.round(b.people / PEOPLE_PER_SQUARE));
  if (wide) {
    const gap = 72;
    const cols = counts.map((n, i) => (i === 0 ? g.cols : Math.ceil(n / rows0)));
    const area = { x: w * 0.03, w: w * 0.47 };
    const k = Math.min(1, (area.w - gap * 2) / (cols.reduce((a, b) => a + b, 0) * g.pitch));
    const pitch = g.pitch * k, height = rows0 * pitch;
    const y = g.cy - height / 2;
    let x = area.x;
    const blocks = cols.map((c) => { const b = { x, y, cols: c, rows: rows0 }; x += c * pitch + gap; return b; });
    return { k, blocks, pitch, labels: blocks.map((b) => ({ x: b.x, y: b.y - 10 })) };
  }
  const label = 70, gap = 10;
  const rows = counts.map((n, i) => (i === 0 ? rows0 : Math.ceil(n / g.cols)));
  const area = { y: h * 0.32, h: h * 0.62 };
  const k = Math.min(1, (area.h - 3 * (label + gap)) / (rows.reduce((a, b) => a + b, 0) * g.pitch));
  const pitch = g.pitch * k, width = g.cols * pitch;
  const x = (w - width) / 2;
  let y = area.y;
  const blocks = rows.map((r) => { y += label; const b = { x, y, cols: g.cols, rows: r }; y += r * pitch + gap; return b; });
  return { k, blocks, pitch, labels: blocks.map((b) => ({ x: b.x, y: b.y - 6 })) };
}

export default function PopulationScroll() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
  /** Group labels, per breakdown. */
  const labelEls = useRef<(HTMLParagraphElement | null)[][]>(BREAKDOWNS.map(() => []));
  const typeEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const countyEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const ukEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const focusEls = useRef<(HTMLDivElement | null)[]>([]);
  const barEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const barNumEls = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const sec = section.current!, cvs = canvas.current!, counter = count.current!;
    const ctx = cvs.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let grid: Grid | null = null;
    let bands: Bands[] = [];
    let types: Bands | null = null;
    let lords = new Set<number>();
    let uk: UkView | null = null;
    let counties: Counties | null = null;
    let bars: Bars | null = null;
    /** Where the first square starts: the empty slot under the title (centre and size). */
    let start = { x: 0, y: 0, size: 32 };
    let w = 0, h = 0, frame = 0, dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cvs.clientWidth; h = cvs.clientHeight;
      cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grid = layoutGrid(w, h);
      bands = BAND_COUNTS.map((counts) => layoutBands(w, h, grid!, counts));
      types = layoutBands(w, h, grid, TYPE_COUNTS);
      counties = layoutCounties(w, h, grid, types);
      bars = layoutBars(w, h, counties);
      uk = layoutUk(w, h, grid);
      // The landowners' squares: the first (big-house) square of each of the biggest counties.
      lords = new Set(BY_SIZE.slice(0, LORD_SQUARES).map((co) => {
        const c = COUNTIES_1841.indexOf(co);
        return Array.from({ length: N }, (_, r) => r).find((r) => counties!.county[r] === c && counties!.nth[r] === 0)!;
      }));
      // offsetLeft/Top ignore the fade's transform, so this is the slot's resting place.
      const s = slot.current!;
      start = { x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight / 2, size: s.offsetWidth };
      draw();
    };

    const draw = () => {
      frame = 0;
      if (!grid || !types || !counties || !bars || !bands.length) return;
      const rect = sec.getBoundingClientRect();
      const p = clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight));

      // The opening words fade and drift up; the square's caption follows.
      const out = between(p, INTRO_OUT);
      intro.current!.style.opacity = String(1 - out);
      intro.current!.style.transform = `translateY(${-out * 24}px)`;
      hint.current!.style.opacity = String(1 - out);
      caption.current!.style.opacity = String(1 - between(p, CAPTION_OUT));

      let t = between(p, GROW);
      // Each breakdown's move (eased, for sizes and colours) and its labels.
      const uRawAll = BAND_MOVE.map((m) => between(p, m));
      let us = uRawAll.map(easeInOut);
      let shownAll = BAND_LABELS.map((m) => between(p, m));
      let c = easeInOut(between(p, COUNTY));
      let named = between(p, COUNTY_LABELS);
      let r = easeInOut(between(p, BARS));
      let ranked = between(p, BAR_LABELS);
      let ty = easeInOut(between(p, TYPES_MOVE));
      let typeShown = between(p, TYPE_LABELS);
      // How much one class is picked out, and which: a gentle rise and fall within its window.
      // Picked out while its note is near the middle of the screen: fully within
      // 15% of it, fading out by 35%. On a phone, where the note's box sits over
      // the squares, wherever leaves that class's band in view: low for the top
      // bands, high for the bottom ones.
      const focusAt = (k: number) => (w >= 900 ? 0.5 : types!.labels[k]!.top < h * 0.45 ? 0.76 : 0.24);
      let focusK = -1, focusAmt = 0;
      focusEls.current.forEach((el, k) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs((r.top + r.height / 2) / h - focusAt(k));
        const a = clamp01(1 - (d - 0.15) / 0.2);
        if (a > focusAmt) { focusAmt = a; focusK = k; }
      });
      if (still.matches) { // reduced motion: jump between states
        t = t > 0 ? 1 : 0; us = us.map((x) => (x > 0 ? 1 : 0)); shownAll = shownAll.map((x) => (x > 0 ? 1 : 0));
        c = c > 0 ? 1 : 0; named = named > 0 ? 1 : 0;
        ty = ty > 0 ? 1 : 0; typeShown = typeShown > 0 ? 1 : 0; focusAmt = focusAmt > 0 ? 1 : 0;
        r = r > 0 ? 1 : 0; ranked = ranked > 0 ? 1 : 0;
      }
      // Unsmoothed progress through each move: each square eases on its own (see STAGGER).
      const cRaw = still.matches ? c : between(p, COUNTY);
      const tyRaw = still.matches ? ty : between(p, TYPES_MOVE);
      const rRaw = still.matches ? r : between(p, BARS);
      const uRaws = still.matches ? us : uRawAll;
      const u = us[0]!; // the first breakdown: the block coming back together from the bars
      // Squares grow exponentially, so the camera pulls back at a steady rate.
      const n = t >= 1 ? N : Math.max(1, Math.round(N ** easeInOut(t)));
      // Zoomed so what's filled in spans most of the block area, until the whole block is in view.
      const zoomMax = Math.max(1, start.size / grid.size);
      const zoom = Math.min(zoomMax, Math.max(1, (Math.min(grid.gw, grid.gh) * 0.9) / (Math.sqrt(n) * grid.pitch)));
      // From the first square in its slot under the title, to the block in its place.
      // As soon as the scrolling starts, the growing squares also glide over to
      // the block's own place (on a wide screen, the left half), so they never
      // sit under the words in the right-hand column.
      const kZoom = zoomMax > 1 ? (zoomMax - zoom) / (zoomMax - 1) : 1;
      const k = Math.max(kZoom, still.matches ? (between(p, PAN) > 0 ? 1 : 0) : easeInOut(between(p, PAN)));
      const fx = grid.xs[0]! + (grid.cx - grid.xs[0]!) * kZoom, fy = grid.ys[0]! + (grid.cy - grid.ys[0]!) * kZoom;
      const ox = start.x + (grid.cx - start.x) * k, oy = start.y + (grid.cy - start.y) * k;
      // The pull back to the whole United Kingdom: out, a pause, and back.
      const ukAmt = uk ? (still.matches ? (between(p, UK_OUT) > 0 && between(p, UK_BACK) < 1 ? 1 : 0)
        : easeInOut(between(p, UK_OUT)) * (1 - easeInOut(between(p, UK_BACK)))) : 0;
      let s = (grid.size + (types.size - grid.size) * ty + (counties.size - types.size) * c + (bars.size - counties.size) * r + (bands[0]!.size - bars.size) * u) * zoom;
      if (ukAmt > 0) s *= 1 + (uk!.k - 1) * ukAmt;

      // The page's own colours (black or white, per the light/dark switch).
      const css = getComputedStyle(sec);
      const ink = css.getPropertyValue('--f-ink').trim() || '#ededed';
      const first = css.getPropertyValue('--f-accent').trim() || '#23864a';
      const ieGreen = css.getPropertyValue('--f-ie').trim() || first;
      const typeCols = TYPE_VARS.map((v) => css.getPropertyValue(v).trim() || ink);
      const typeNow = typeCols.map((col) => (ty >= 1 ? col : mix(ink, col, ty)));
      const at = (i: number) => {
        // Where square i is: in the block, then in its county on the map, then
        // in its county's bar, then in each breakdown's band in turn.
        const bx = grid!.xs[i]!, by = grid!.ys[i]!;
        let px = bx, py = by;
        const go = (stage: number, tx: number, ty: number) => {
          if (stage <= 0) return;
          const d = DELAY[i]! * STAGGER;
          const k = easeInOut(clamp01((stage - d) / (1 - STAGGER)));
          if (k <= 0) return;
          const dx = tx - px, dy = ty - py;
          const bow = Math.sin(Math.PI * k) * CURVE * (i % 2 ? 1 : -1);
          px += dx * k - dy * bow; py += dy * k + dx * bow;
        };
        go(tyRaw, types!.xs[i]!, types!.ys[i]!);
        go(cRaw, counties!.xs[i]!, counties!.ys[i]!);
        go(rRaw, bars!.xs[i]!, bars!.ys[i]!);
        for (let b = 0; b < bands.length; b++) {
          const tx = bands[b]!.xs[i]!;
          if (!Number.isNaN(tx)) go(uRaws[b]!, tx, bands[b]!.ys[i]!);
        }
        let cx = ox + (px - fx) * zoom, cy = oy + (py - fy) * zoom;
        if (ukAmt > 0) { // Ireland's block, shrunk into its place beside Britain
          const b = uk!.blocks[0]!;
          cx += (b.x + (cx - grid!.x0) * uk!.k - cx) * ukAmt;
          cy += (b.y + (cy - grid!.y0) * uk!.k - cy) * ukAmt;
        }
        return [cx - s / 2, cy - s / 2] as const;
      };
      ctx.clearRect(0, 0, w, h);
      // Colour: plain ink until the first breakdown, then each square takes its
      // group's colour, changing to its next group's as each breakdown comes in.
      // Squares that take no part in a breakdown (the farms) fade out.
      const palettes = BAND_VARS.map((vars) => vars.map((v) => css.getPropertyValue(v).trim() || ink));
      let cur = -1; // the latest breakdown under way
      for (let b = 0; b < us.length; b++) if (us[b]! > 0) cur = b;
      const blend = new Map<string, string>(); // colour pairs, worked out once per frame
      // The landowners picked out on the bar chart, everyone else dimmed; back as religion comes in.
      const lord = (still.matches ? (between(p, LORDS) > 0 ? 1 : 0) : easeInOut(between(p, LORDS))) * (1 - us[0]!);
      // Before the first breakdown: ink, then the colour of the family's class of house,
      // the rest dimmed while one class is picked out.
      const base = (i: number) => (ty > 0 ? typeNow[types!.group[i]!]! : ink);
      const colourOf = (i: number): [string, number] => {
        if (cur < 0) return [base(i), focusAmt > 0 && types!.group[i] !== focusK ? 0.9 * (1 - 0.72 * focusAmt) : 0.9];
        const g = bands[cur]!.group[i]!, k = us[cur]!;
        const from = cur === 0 ? base(i) : (() => { const pg = bands[cur - 1]!.group[i]!; return pg === 255 ? ink : palettes[cur - 1]![pg]!; })();
        if (g === 255) return [from, 0.9 * (1 - k)];
        const to = palettes[cur]![g]!;
        if (k >= 1 || from === to) return [to, 0.9];
        const key = `${from}|${to}`;
        let c2 = blend.get(key);
        if (!c2) { c2 = mix(from, to, k); blend.set(key, c2); }
        return [c2, 0.9];
      };
      // Squares are snapped to whole device pixels so their edges stay crisp,
      // with softly rounded corners once they're big enough to show it. Drawn in
      // batches, one path per colour.
      const snap = (v: number) => Math.round(v * dpr) / dpr;
      const ss = Math.max(1 / dpr, snap(s));
      const radius = ss * dpr >= 5 ? ss * 0.18 : 0; // softly rounded, once big enough to show it
      const shape = (path: Path2D | CanvasRenderingContext2D, x: number, y: number, size = ss, r = radius) => {
        if (r > 0 && 'roundRect' in path) path.roundRect(snap(x), snap(y), size, size, r);
        else path.rect(snap(x), snap(y), size, size);
      };
      const batches = new Map<string, { fill: string; alpha: number; path: Path2D }>();
      for (let i = 1; i < n; i++) {
        const [x, y] = at(i);
        if (x > w || y > h || x + s < 0 || y + s < 0) continue;
        const [fill0, a0] = colourOf(i);
        const fill = ukAmt > 0 ? (ukAmt >= 1 ? ieGreen : mix(fill0, ieGreen, ukAmt)) : fill0;
        const alpha = lord > 0 && !lords.has(i) ? a0 * (1 - 0.88 * lord) : a0;
        if (alpha <= 0.01) continue;
        const a = Math.round(alpha * 50) / 50; // a few alpha steps, so batches stay few
        const key = `${fill}|${a}`;
        let batch = batches.get(key);
        if (!batch) { batch = { fill, alpha: a, path: new Path2D() }; batches.set(key, batch); }
        shape(batch.path, x, y);
      }
      for (const { fill, alpha, path } of batches.values()) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.fill(path);
      }
      // The first square stays green, the 1,000 people you started with, until
      // the block splits into classes: then it becomes one of the crowd.
      const [own, ownA] = colourOf(0);
      const ownAlpha = lord > 0 && !lords.has(0) ? ownA * (1 - 0.88 * lord) : ownA;
      ctx.globalAlpha = ty >= 1 ? ownAlpha : 1 - (1 - ownAlpha) * ty;
      ctx.fillStyle = ty <= 0 ? first : ty >= 1 ? own : mix(first, own, ty);
      const [x0, y0] = at(0);
      ctx.beginPath(); shape(ctx, x0, y0); ctx.fill();
      // Scotland, and England and Wales, beside Ireland at the same scale, a little dimmer.
      if (ukAmt > 0) {
        const sb = Math.max(1 / dpr, snap(grid.size * uk!.k));
        uk!.blocks.slice(1).forEach((b, j) => {
          const path = new Path2D();
          const count = Math.round(UK_BLOCKS[j + 1]!.people / PEOPLE_PER_SQUARE);
          for (let q = 0; q < count; q++) {
            const x = b.x + ((q % b.cols) + 0.5) * uk!.pitch, y = b.y + (Math.floor(q / b.cols) + 0.5) * uk!.pitch;
            shape(path, x - sb / 2, y - sb / 2, sb, sb * dpr >= 5 ? sb * 0.18 : 0);
          }
          // In its own colour; in once Ireland's block has mostly shrunk into place.
          ctx.globalAlpha = 0.9 * clamp01((ukAmt - 0.4) / 0.6);
          ctx.fillStyle = css.getPropertyValue(UK_BLOCKS[j + 1]!.colour).trim() || ink;
          ctx.fill(path);
        });
      }
      // The landowners, full strength and ringed so they can be found.
      if (lord > 0) {
        ctx.globalAlpha = lord;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.5;
        for (const i of lords) {
          const [x, y] = at(i);
          ctx.fillStyle = ink;
          ctx.beginPath(); shape(ctx, x, y); ctx.fill();
          ctx.beginPath(); shape(ctx, x - 4, y - 4, ss + 8, radius > 0 ? radius + 3 : 2); ctx.stroke();
        }
      }

      // The running count, as a label just under what's drawn so far (under the
      // block once it's complete), lined up with its left edge. Gone once it splits.
      const people = n >= N ? CENSUS_1841.total : n * PEOPLE_PER_SQUARE;
      counter.textContent = `${fmt.format(people)} people`;
      const midX = ox + (grid.cx - fx) * zoom, midY = oy + (grid.cy - fy) * zoom;
      const halfW = Math.min(grid.gw, Math.sqrt(n) * grid.pitch * 1.15 * zoom) / 2;
      const halfH = Math.min(grid.gh * zoom, Math.sqrt(n) * grid.pitch * 1.15 * zoom) / 2;
      const left = t >= 1 ? grid.x0 : midX - Math.min(halfW, w / 2 - 20);
      const top = t >= 1 ? grid.y0 + grid.gh + 14 : midY + halfH + 14;
      counter.style.left = `${Math.max(20, left)}px`;
      counter.style.top = `${Math.min(h - 56, top)}px`;
      counter.style.opacity = String(t > 0 ? (1 - ty) * (1 - ukAmt) : 0);
      // The countries' names, under (or, on a phone, over) their blocks.
      uk!.labels.forEach((l, i) => {
        const el = ukEls.current[i];
        if (!el) return;
        el.style.left = `${l.x}px`;
        el.style.top = `${l.y}px`;
        const vis = clamp01((ukAmt - 0.5) / 0.5); // once the blocks are nearly in place
        el.style.opacity = String(vis);
        el.style.visibility = vis > 0 ? 'visible' : 'hidden';
      });

      // The classes' labels, above their bands; gone as the squares head for their counties.
      types.labels.forEach((l, k) => {
        const el = typeEls.current[k];
        if (!el) return;
        const vis = typeShown * (1 - c);
        el.style.left = `${l.x}px`;
        el.style.top = `${l.top + LABEL_GAP - 7}px`;
        el.style.opacity = String(vis * (focusAmt > 0 && k !== focusK ? 1 - 0.6 * focusAmt : 1));
        el.style.visibility = vis > 0 ? 'visible' : 'hidden';
      });

      // Each breakdown's group labels, in the gap above each band; gone as the next one moves in.
      bands.forEach((band, b) => {
        const vis = shownAll[b]! * (1 - (us[b + 1] ?? 0));
        band.labels.forEach((l, i) => {
          const el = labelEls.current[b]![i];
          if (!el) return;
          el.style.left = `${l.x}px`;
          el.style.top = `${l.top + LABEL_GAP - 7}px`;
          el.style.opacity = String(vis);
          el.style.visibility = vis > 0 ? 'visible' : 'hidden';
        });
      });

      // County names, under each cluster on the map.
      counties.boxes.forEach((b, i) => {
        const el = countyEls.current[i];
        if (!el) return;
        el.style.left = `${b.x}px`;
        el.style.top = `${b.y + b.h + 3}px`;
        el.style.opacity = String(named * (1 - r));
      });

      // The ranked chart: each county's name left of its bar, its number past the end.
      bars.rows.forEach((row, i) => {
        const name = barEls.current[i], num = barNumEls.current[i];
        if (name) { name.style.left = `${row.nameRight}px`; name.style.top = `${row.mid}px`; name.style.opacity = String(ranked * (1 - u)); }
        if (num) { num.style.left = `${row.end}px`; num.style.top = `${row.mid}px`; num.style.opacity = String(ranked * (1 - u)); }
      });
    };

    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };
    resize();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', resize);
    still.addEventListener('change', request);
    // The light/dark switch swaps a class on <html>: redraw in the new colours.
    const themes = new MutationObserver(request);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', resize);
      still.removeEventListener('change', request);
      themes.disconnect();
    };
  }, []);

  return (
    <section ref={section} className={styles.scroller} style={{ height: `${SECTION_SVH}svh` }}>
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        {/* The opening screen: the title, and under it the first square (drawn on the canvas, in this slot). */}
        <div className={styles.opening}>
          <div ref={intro} className={styles.openingText}>
            <h1 className={styles.title}>The Famine in numbers</h1>
          </div>
          <div ref={slot} className={styles.slot} aria-hidden="true" />
          <p ref={caption} className={styles.caption}>
            This square is <b>1,000 people</b>.
          </p>
          <p ref={hint} className={styles.hint}>Scroll to reveal more</p>
        </div>
        <p ref={count} className={styles.count} aria-hidden="true" />
        {BREAKDOWNS.map((b, k) => b.groups.map((g, i) => {
          const values = b.groups.map((x) => x.value);
          const count = unitCount(b, i);
          return (
            <p key={`${b.key}-${g.name}`} ref={(el) => { labelEls.current[k]![i] = el; }} className={styles.groupLabel}>
              <i className={styles.swatch} style={{ background: `var(${BAND_VARS[k]![i]})` }} aria-hidden="true" />
              <b>{g.name}</b>{b.showShare === false ? '' : ` ${share(values, i)}`}
              <span>{b.showShare === false ? ' ' : ', '}{count ?? `about ${millions((CENSUS_1841.total * g.value) / 100)}`}</span>
            </p>
          );
        }))}
        {UK_BLOCKS.map((b, i) => (
          <p key={b.name} ref={(el) => { ukEls.current[i] = el; }} className={styles.ukLabel}>
            <Flag kind={b.flag} />
            <b>{b.name}</b>
            <span>{millions(b.people)} &middot; {ukPct(b.people)}%</span>
          </p>
        ))}
        {TYPES.map((t, k) => (
          <p key={t.name} ref={(el) => { typeEls.current[k] = el; }} className={styles.groupLabel}>
            <i className={styles.swatch} style={{ background: `var(${TYPE_VARS[k]})` }} aria-hidden="true" />
            <b>{t.name}</b>, {t.what} <span>{typePct(k)}% of families</span>
          </p>
        ))}
        {COUNTIES_1841.map((co, i) => (
          <p key={`bar-${co.name}`} ref={(el) => { barEls.current[i] = el; }} className={styles.barName}>{co.name}</p>
        ))}
        {COUNTIES_1841.map((co, i) => (
          <p key={`num-${co.name}`} ref={(el) => { barNumEls.current[i] = el; }} className={styles.barNum}>
            <span className={styles.full}>{fmt.format(co.people)}</span>
            <span className={styles.short}>{Math.round(co.people / 1000)}k</span>
          </p>
        ))}
        {COUNTIES_1841.map((co, i) => (
          <p key={co.name} ref={(el) => { countyEls.current[i] = el; }}
            className={`${styles.countyLabel} ${COUNTY_COUNTS[i]! < 200 ? styles.small : ''}`}>
            {co.name}
          </p>
        ))}
      </div>
      <div className={styles.steps}>
        <p className={`${styles.step} ${styles.s1}`}>
          On {CENSUS_1841.taken}, Ireland&rsquo;s census counted everyone on the island.
        </p>
        {/* Beside the full block (the count is already under it): who these people were. */}
        <div className={`${styles.step} ${styles.note} ${styles.s2}`}>
          <Figure picture={PICTURES.ireland1841} />
          <p className={styles.noteHead}>Ireland in 1841</p>
          <p>
            The population had grown by {millions(CENSUS_1841.total - IRELAND_1841.population1821)} in twenty years,
            from {millions(IRELAND_1841.population1821)} in 1821.
          </p>
          <p>
            Two-thirds of families lived chiefly by farming. The census found nearly half of rural
            families living &ldquo;in the lowest state&rdquo;: one-room cabins with mud walls.
          </p>
        </div>

        {/* Who they were: the four classes of house, then each in turn. */}
        <div className={`${styles.step} ${styles.note}`} style={{ top: `${STEP_AT.uk}svh` }}>
          <p className={styles.noteHead}>Part of the United Kingdom</p>
          <p>
            Since 1801 Ireland had been part of the United Kingdom: the world&rsquo;s leading industrial power, at the
            heart of the largest empire on earth.
          </p>
          <p>
            Ireland held {ukPct(CENSUS_1841.total)}% of its people: three times Scotland&rsquo;s, and half as many as
            England and Wales.
          </p>
        </div>
        <p className={styles.step} style={{ top: `${STEP_AT.types}svh` }}>
          Who were they? The census sorted every family by the house it lived in: four classes, from the big house
          down to the mud cabin.
        </p>
        {TYPE_NOTES.map((n, k) => (
          <div key={n.head} ref={(el) => { focusEls.current[k] = el; }} className={`${styles.step} ${styles.note} ${styles.classNote}`}
            style={{ top: `${STEP_AT.focus[k]}svh` }}>
            <p className={styles.noteHead}>
              {k === 3 ? <b className={styles.poor}>{n.head}</b> : n.head}: {typePct(k)}% of families
            </p>
            {n.lines.map(([label, text]) => <p key={label}><b>{label}.</b> {text}</p>)}
          </div>
        ))}

        <p className={styles.step} style={{ top: `${STEP_AT.where}svh` }}>
          Where they lived. Each cluster is a county, roughly in its place on the map, one square for every thousand people.
        </p>
        <div className={`${styles.step} ${styles.note}`} style={{ top: `${STEP_AT.map}svh` }}>
          <p className={styles.noteHead}>Poorest in the west</p>
          <p>
            <b className={styles.poor}>The mud cabins</b> were everywhere, but most of all in the west and south.
            In Connacht it was {cabinPct('Connacht')}% of families, and in Munster {cabinPct('Munster')}%.
            In Ulster, {cabinPct('Ulster')}%; in Leinster, {cabinPct('Leinster')}%.
          </p>
          <p className={styles.fine}>Each county is shown at its province&rsquo;s rate.</p>
        </div>
        <div className={`${styles.step} ${styles.note}`} style={{ top: `${STEP_AT.ranked}svh` }}>
          <p className={styles.noteHead}>Ranked</p>
          <p>
            {CORK.name} was the biggest county by far: {fmt.format(CORK.people)} people, more than twice{' '}
            {DUBLIN.name}&rsquo;s {fmt.format(DUBLIN.people)}.
          </p>
          <p>
            The five biggest counties, {TOP5.slice(0, 4).map((c) => c.name).join(', ')} and {TOP5[4]!.name}, held{' '}
            {TOP5_PCT}% of the population between them.
          </p>
        </div>
        <div className={`${styles.step} ${styles.note}`} style={{ top: `${STEP_AT.lords}svh` }}>
          <p className={styles.noteHead}>Who owned it</p>
          <p>
            Half the land of Ireland belonged to just {LAND_1870.halfTheIslandFamilies} families: about{' '}
            {fmt.format(LORD_PEOPLE)} people. That&rsquo;s the {LORD_SQUARES === 4 ? 'four' : LORD_SQUARES} squares still lit.
          </p>
          <p className={styles.fine}>
            Landowners counted in the 1870s; people at the 1841 average of {FAMILY_SIZE.toFixed(1)} to a family.
          </p>
        </div>
        {/* Who they were: each breakdown's opening line, then its note once the bands are in. */}
        {BREAKDOWNS.map((b, k) => (
          <div key={b.key}>
            <p className={styles.step} style={{ top: `${captionAt(k, 0)}svh` }}>{b.intro}</p>
            <div className={`${styles.step} ${styles.note}`} style={{ top: `${captionAt(k, 1)}svh` }}>
              {b.picture && <Figure picture={b.picture} />}
              <p className={styles.noteHead}>{b.note.head}</p>
              {b.note.lines.map((line) => <p key={line}>{line}</p>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** A picture from the time beside a note. Hidden if its file isn't there. */
function Figure({ picture }: { picture: Picture }) {
  const [missing, setMissing] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // The image may have failed before React was listening.
  useEffect(() => { const el = img.current; if (el && el.complete && el.naturalWidth === 0) setMissing(true); }, []);
  if (missing) return null;
  return (
    <figure className={styles.figure}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a plain scan, no resizing needed */}
      <img ref={img} src={picture.src} alt={picture.alt} loading="lazy" onError={() => setMissing(true)} />
      <figcaption>
        {picture.caption} <a href={picture.credit.url}>{picture.credit.label}</a>
      </figcaption>
    </figure>
  );
}

/**
 * Small flags over the countries' blocks, from Wikimedia Commons (public
 * domain), saved in public/famine/flags/: Ireland's green harp flag, the flag
 * of Ireland at the time; Scotland's Saltire; England's cross of St George.
 */
function Flag({ kind }: { kind: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a small static SVG
  return <img className={styles.flag} src={`/famine/flags/${kind}.svg`} alt="" height={20} />;
}
