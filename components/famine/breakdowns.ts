/**
 * The "who they were" breakdowns that follow the county map and ranking.
 * Each one sorts the same squares into labelled bands, one per group. Religion
 * comes from 1834, ownership from 1870; the rest from the 1841 census.
 */
import { type Picture, PICTURES, BEFORE_1845, CENSUS_1841, LAND_1870, POTATO, RELIGION_1834 } from './data';

export interface Breakdown {
  key: string;
  /** What's being counted, for the labels ("families", "houses"...). Null: percentages only. */
  unit: string | null;
  groups: { name: string; value: number }[];
  /**
   * Colours: 'religion' (muted green and oranges), or a grey scale with one
   * group picked out in a warm colour: the most exposed (`hot`).
   */
  colours: 'religion' | 'scale';
  hot?: number;
  /**
   * How many squares take part (one per thousand of whatever's counted); the
   * rest fade away. Leave out to use every square, split in proportion.
   */
  squares?: number;
  /** Labels' count text, where the figure is an estimate ("about 3 million", "800,000 to 1 million"). */
  countLabels?: string[];
  /** False: leave the percentage off the labels (for estimates, where it would look too exact). */
  showShare?: boolean;
  source: { label: string; url: string };
  /** Any further sources the captions draw on. */
  moreSources?: { label: string; url: string }[];
  /** A picture from the time, shown with the note. */
  picture?: Picture;
}

const num = new Intl.NumberFormat('en-IE').format;
const pct = (values: number[], i: number) => (100 * values[i]!) / values.reduce((a, b) => a + b, 0);
/** "37%" (whole numbers unless under 10, where a decimal helps). */
export const share = (values: number[], i: number) => {
  const v = pct(values, i);
  return `${v < 10 ? v.toFixed(1).replace(/\.0$/, '') : Math.round(v)}%`;
};

export const BREAKDOWNS: (Breakdown & { intro: string; note: { head: string; lines: string[] } })[] = [
  {
    key: 'religion',
    unit: null,
    groups: RELIGION_1834.groups.map((g) => ({ name: g.name, value: g.pct })),
    colours: 'religion',
    source: RELIGION_1834.source,
    intro: 'The 1841 census didn’t ask about religion. The closest count, a government survey in 1834, divides the island like this.',
    note: {
      head: 'Religion',
      lines: ['Four in five were Catholic. The Church of Ireland, about one in ten, was the state church, and the church of most of the landowners.'],
    },
  },
  {
    key: 'ownership',
    unit: null,
    picture: PICTURES.ownership,
    groups: [
      { name: 'Tenants', value: LAND_1870.tenantsPct },
      { name: 'Owned their land', value: LAND_1870.ownersPct },
    ],
    colours: 'scale',
    hot: 0,
    source: LAND_1870.sources[0]!,
    moreSources: LAND_1870.sources.slice(1),
    countLabels: ['of farmers, 1870', 'of farmers, 1870'],
    intro: 'Most families lived off the land, but almost none of them owned it. These are farmers in 1870, the nearest full count.',
    note: {
      head: 'Who owned the land',
      lines: [
        `${LAND_1870.tenantsPct}% of farmers were tenants; only ${LAND_1870.ownersPct}% owned their land.`,
        'Before the Famine, a government inquiry (the Devon Commission, 1843–45) found most tenants had no lease and no protection against eviction.',
      ],
    },
  },
  {
    key: 'potato',
    unit: null,
    groups: [
      { name: 'Lived almost entirely on potatoes', value: POTATO.people },
      { name: 'Everyone else', value: CENSUS_1841.total - POTATO.people },
    ],
    colours: 'scale',
    hot: 0,
    showShare: false,
    countLabels: ['about 3 million', 'about 5.2 million'],
    source: POTATO.sources[0]!,
    moreSources: POTATO.sources.slice(1),
    intro: 'And about three million of them lived almost entirely on one crop.',
    note: {
      head: 'One crop',
      lines: [
        `The poorest third ate potatoes at nearly every meal: ${POTATO.poundsPerDay[0]} to ${POTATO.poundsPerDay[1]} pounds a day for a grown man.`,
        `Most grew a single variety, the ${POTATO.variety}: watery, but reliable and high-yielding.`,
      ],
    },
  },
  {
    key: 'leaving',
    unit: null,
    picture: PICTURES.leaving,
    groups: [
      { name: 'To North America', value: BEFORE_1845.northAmerica[0] },
      { name: 'To Britain', value: BEFORE_1845.britainAtLeast },
      { name: 'To Australia, mostly convicts', value: BEFORE_1845.australia },
    ],
    colours: 'scale',
    showShare: false,
    countLabels: [
      `${num(BEFORE_1845.northAmerica[0])} to 1 million`,
      `at least ${num(BEFORE_1845.britainAtLeast)}`,
      `at least ${num(BEFORE_1845.australia)}`,
    ],
    squares: Math.round((BEFORE_1845.northAmerica[0] + BEFORE_1845.britainAtLeast + BEFORE_1845.australia) / 1000),
    source: BEFORE_1845.sources[0]!,
    moreSources: BEFORE_1845.sources.slice(1),
    intro: 'Hunger wasn’t new, and nor was leaving. Each square is now a thousand people who left between 1815 and 1845, at the low end of the estimates.',
    note: {
      head: 'Before 1845',
      lines: [
        `Between 1815 and 1845, ${num(BEFORE_1845.northAmerica[0])} to a million people left for North America, and at least half a million more for Britain.`,
        `A century earlier, in 1740–41, frost and then drought killed ${num(BEFORE_1845.famine1740.deaths[0])} to ${num(BEFORE_1845.famine1740.deaths[1])} people: up to a fifth of the population.`,
      ],
    },
  },
];

/** Every distinct source the breakdowns use, for the page's source note. */
export const BREAKDOWN_SOURCES = [...new Map(BREAKDOWNS.flatMap((b) => [b.source, ...(b.moreSources ?? [])]).map((s) => [s.url, s])).values()];

/** Labels' counts: "974,188 families". */
export const unitCount = (b: Breakdown, i: number) =>
  b.countLabels?.[i] ?? (b.unit ? `${new Intl.NumberFormat('en-IE').format(b.groups[i]!.value)} ${b.unit}` : null);
