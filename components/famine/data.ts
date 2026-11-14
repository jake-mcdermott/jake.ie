/**
 * Figures for "The Great Famine in numbers". Every number on the page comes from
 * here, with where it came from.
 */

/** One square on the page stands for this many people. */
export const PEOPLE_PER_SQUARE = 1000;

/** The 1841 census: the first full count of everyone on the island. */
export const CENSUS_1841 = {
  total: 8_175_124,
  taken: '6 June 1841',
  source: {
    label: 'Census of Ireland, 1841',
    url: 'https://en.wikipedia.org/wiki/1841_census_of_Ireland',
  },
};

/** The United Kingdom at its 1841 censuses: Ireland beside Great Britain. */
export const UK_1841 = {
  englandWales: 15_914_148,
  scotland: 2_620_184,
  source: { label: '1841 United Kingdom census', url: 'https://en.wikipedia.org/wiki/1841_United_Kingdom_census' },
};

/** Ireland in 1841, for the note beside the full block. */
export const IRELAND_1841 = {
  population1821: 6_800_000,
  source: {
    label: 'RTÉ, "Ireland before the Great Famine"',
    url: 'https://www.rte.ie/history/the-great-irish-famine/2020/0630/1150604-ireland-before-the-great-famine',
  },
};

/**
 * Religion. The 1841 census didn't ask; the closest count is the 1834
 * Commission of Public Instruction. Shares as given in Gregory, Ell &
 * Cunningham, "Troubled Geographies", ch. 3 (they sum to 99.97%).
 */
export const RELIGION_1834 = {
  groups: [
    { name: 'Catholic', pct: 80.9 },
    { name: 'Church of Ireland', pct: 10.7 },
    { name: 'Presbyterian', pct: 8.1 },
    { name: 'Other Protestant', pct: 0.27 },
  ],
  source: {
    label: 'Commission of Public Instruction, 1834 (via Troubled Geographies, ch. 3)',
    url: 'https://www.lancaster.ac.uk/troubledgeogs/chap3.htm',
  },
};

/**
 * Split `total` squares between groups in proportion to their shares, so the
 * counts add up exactly (largest remainders get the leftover squares).
 */
export function splitSquares(total: number, pcts: number[]): number[] {
  const sum = pcts.reduce((a, b) => a + b, 0);
  const exact = pcts.map((p) => (total * p) / sum);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) { if (left-- <= 0) break; out[i]!++; }
  return out;
}

/**
 * Population of each county at the 1841 census (adds up to CENSUS_1841.total),
 * with a rough centre point used only to place it on the page's map. Names as
 * they were in 1841: Queen's County is Laois today, King's County Offaly.
 * Figures as tabled in Wikipedia's "1841 census of Ireland" (uncited there);
 * to be checked against the census's own county tables.
 */
export const COUNTIES_1841: { name: string; province: 'Leinster' | 'Munster' | 'Ulster' | 'Connacht'; people: number; lat: number; lon: number }[] = [
  { name: 'Cork', province: 'Munster', people: 854_118, lat: 51.95, lon: -8.75 },
  { name: 'Galway', province: 'Connacht', people: 440_198, lat: 53.35, lon: -8.8 },
  { name: 'Tipperary', province: 'Munster', people: 435_553, lat: 52.65, lon: -7.85 },
  { name: 'Mayo', province: 'Connacht', people: 388_887, lat: 53.9, lon: -9.3 },
  { name: 'Dublin', province: 'Leinster', people: 372_773, lat: 53.38, lon: -6.25 },
  { name: 'Down', province: 'Ulster', people: 361_446, lat: 54.33, lon: -5.85 },
  { name: 'Antrim', province: 'Ulster', people: 360_875, lat: 54.86, lon: -6.21 },
  { name: 'Limerick', province: 'Munster', people: 330_029, lat: 52.52, lon: -8.75 },
  { name: 'Tyrone', province: 'Ulster', people: 312_956, lat: 54.6, lon: -7.2 },
  { name: 'Donegal', province: 'Ulster', people: 296_448, lat: 54.92, lon: -7.95 },
  { name: 'Kerry', province: 'Munster', people: 293_880, lat: 52.15, lon: -9.57 },
  { name: 'Clare', province: 'Munster', people: 286_394, lat: 52.86, lon: -9.0 },
  { name: 'Roscommon', province: 'Connacht', people: 253_591, lat: 53.75, lon: -8.25 },
  { name: 'Cavan', province: 'Ulster', people: 243_158, lat: 53.99, lon: -7.36 },
  { name: 'Armagh', province: 'Ulster', people: 232_393, lat: 54.3, lon: -6.62 },
  { name: 'Londonderry', province: 'Ulster', people: 222_174, lat: 54.93, lon: -6.87 },
  { name: 'Kilkenny', province: 'Leinster', people: 202_420, lat: 52.58, lon: -7.25 },
  { name: 'Wexford', province: 'Leinster', people: 202_033, lat: 52.45, lon: -6.6 },
  { name: 'Monaghan', province: 'Ulster', people: 200_442, lat: 54.15, lon: -6.93 },
  { name: 'Waterford', province: 'Munster', people: 196_187, lat: 52.2, lon: -7.6 },
  { name: 'Meath', province: 'Leinster', people: 183_828, lat: 53.65, lon: -6.65 },
  { name: 'Sligo', province: 'Connacht', people: 180_886, lat: 54.15, lon: -8.65 },
  { name: 'Fermanagh', province: 'Ulster', people: 156_481, lat: 54.35, lon: -7.64 },
  { name: 'Leitrim', province: 'Connacht', people: 155_297, lat: 54.1, lon: -8.0 },
  { name: "Queen's (Laois)", province: 'Leinster', people: 153_930, lat: 53.0, lon: -7.4 },
  { name: "King's (Offaly)", province: 'Leinster', people: 146_857, lat: 53.24, lon: -7.7 },
  { name: 'Westmeath', province: 'Leinster', people: 141_300, lat: 53.53, lon: -7.4 },
  { name: 'Louth', province: 'Leinster', people: 128_240, lat: 53.92, lon: -6.48 },
  { name: 'Wicklow', province: 'Leinster', people: 126_143, lat: 52.98, lon: -6.35 },
  { name: 'Longford', province: 'Leinster', people: 115_491, lat: 53.73, lon: -7.7 },
  { name: 'Kildare', province: 'Leinster', people: 114_488, lat: 53.17, lon: -6.8 },
  { name: 'Carlow', province: 'Leinster', people: 86_228, lat: 52.72, lon: -6.83 },
];
export const COUNTIES_1841_SOURCE = {
  label: 'Wikipedia, "1841 census of Ireland" (county table)',
  url: 'https://en.wikipedia.org/wiki/1841_census_of_Ireland',
};

/**
 * The 1841 census's general table, as transcribed by A Vision of Britain
 * through Time (Table 1, by province). National figures are the four
 * provinces added up; each set adds up to its province's total.
 */
export const CENSUS_1841_TABLE1 = {
  label: 'Census of Ireland 1841, Table 1 (via A Vision of Britain through Time)',
  url: 'https://visionofbritain.org.uk/census/table/IRL1841RPT_COU1',
};
export type Province = 'Leinster' | 'Ulster' | 'Munster' | 'Connacht';
const P = <T,>(leinster: T, ulster: T, munster: T, connacht: T): Record<Province, T> => ({ Leinster: leinster, Ulster: ulster, Munster: munster, Connacht: connacht });
const sum = (rows: Record<Province, number[]>) => Object.values(rows)[0]!.map((_, i) => Object.values(rows).reduce((a, r) => a + r[i]!, 0));

/** Inhabited houses by class, first to fourth (fourth: one room, mud walls). */
export const HOUSES_1841 = P([20_052, 74_488, 131_998, 79_921], [7_471, 101_437, 179_745, 125_898], [10_392, 65_024, 125_108, 164_113], [2_165, 23_235, 96_446, 121_346]);
/**
 * Families by the class of house they lived in, first to fourth (fourth: a
 * one-room mud cabin). By province, from the same general table.
 */
export const FAMILIES_1841 = P([39_153, 95_892, 141_387, 85_702], [8_722, 113_276, 187_108, 130_694], [16_262, 86_187, 137_185, 175_477], [3_087, 26_570, 100_979, 125_058]);
/** The share of families in fourth-class (mud cabin) housing, by province, 0-1. */
export const CABIN_SHARE_1841 = Object.fromEntries(
  Object.entries(FAMILIES_1841).map(([k, v]) => [k, v[3]! / v.reduce((a, b) => a + b, 0)]),
) as Record<Province, number>;
export const VOB_CREDIT = 'This work is based on data provided through www.VisionofBritain.org.uk and uses historical material which is copyright of the Great Britain Historical GIS Project and the University of Portsmouth.';

export const NATIONAL_1841 = {
  houses: sum(HOUSES_1841),
};

/** Farm holdings of more than an acre, by size: 1-5, 5-15, 15-30, over 30 acres. */
export const HOLDINGS_1841 = {
  sizes: [310_436, 252_799, 79_342, 48_625],
  source: {
    label: "The Statesman's Year-Book 1871, quoting the census",
    url: "https://kwx.liehendr.com/content/wikisource_en_all_maxi_2022-09/A/Page%3AStatesman's_Year-Book_1871.djvu/289",
  },
};

/** Land and tenancy. Figures for 1870 (the nearest full count); before the Famine ownership was no less concentrated. */
export const LAND_1870 = {
  tenantsPct: 97,
  ownersPct: 3,
  halfTheIslandFamilies: 750,
  sources: [
    { label: 'Winstanley, Ireland and the Land Question 1800–1922, p. 11; Bew, Ireland: The Politics of Enmity, p. 568 (via Wikipedia, "Land War")', url: 'https://en.wikipedia.org/wiki/Land_War' },
    { label: 'Devon Commission, 1843–45 (via Wikipedia)', url: 'https://en.wikipedia.org/wiki/Devon_Commission' },
  ],
};

/** The potato: about the bottom third ("three million potato people", Ó Gráda) lived almost entirely on it. */
export const POTATO = {
  people: 3_000_000,
  poundsPerDay: [9, 11] as const, // per adult male equivalent (4-5 kg)
  variety: 'Lumper',
  sources: [
    { label: 'Ó Gráda, "Ireland\'s Great Famine" (EH.Net Encyclopedia)', url: 'https://eh.net/encyclopedia/irelands-great-famine/' },
    { label: 'RTÉ, "Why was the potato so important?"', url: 'https://www.rte.ie/history/the-great-irish-famine/2020/0715/1153525-why-was-the-potato-so-important/' },
  ],
};

/** Emigration 1815-1845 (Kerby Miller), and the famine of 1740-41 (Dickson). Low ends of the ranges where given. */
export const BEFORE_1845 = {
  northAmerica: [800_000, 1_000_000] as const,
  britainAtLeast: 500_000,
  australia: 35_000,
  famine1740: { deaths: [300_000, 480_000] as const, sharePct: [13, 20] as const },
  sources: [
    { label: 'Kerby Miller, "Migration: Emigration from the Seventeenth Century to 1845" (Encyclopedia of Irish History and Culture)', url: 'https://www.encyclopedia.com/international/encyclopedias-almanacs-transcripts-and-maps/migration-emigration-seventeenth-century-1845' },
    { label: 'Irish Famine (1740–1741), citing David Dickson (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Irish_Famine_(1740%E2%80%931741)' },
  ],
};

/**
 * Pictures: only ones made before 1845. Plates from Bartlett's "The Scenery
 * and Antiquities of Ireland" (1842), public domain; scans from the Wellcome
 * Collection. Files live in public/famine/; a missing file just isn't shown.
 */
const BARTLETT_1842 = {
  label: 'W. H. Bartlett, The Scenery and Antiquities of Ireland, 1842 (Wellcome Collection)',
  url: 'https://wellcomecollection.org/works/fhxvdkdt',
};
export const PICTURES = {
  ireland1841: {
    src: '/famine/pattern-connemara.jpg',
    alt: 'An engraving of a crowd of country people gathered on a hillside in Connemara for a pattern, a saint’s day.',
    caption: 'A pattern (a saint’s day gathering) in Connemara.',
    credit: BARTLETT_1842,
  },
  ownership: {
    src: '/famine/lismore-castle.jpg',
    alt: 'An engraving of Lismore Castle above the River Blackwater, County Waterford.',
    caption: 'Lismore Castle, County Waterford: one of the Duke of Devonshire’s Irish estates.',
    credit: BARTLETT_1842,
  },
  leaving: {
    src: '/famine/cove-of-cork.jpg',
    alt: 'An engraving of the harbour town of Cove, County Cork, with ships at anchor.',
    caption: 'Cove (now Cobh), County Cork, where many emigrant ships sailed from.',
    credit: BARTLETT_1842,
  },
} satisfies Record<string, Picture>;
export interface Picture { src: string; alt: string; caption: string; credit: { label: string; url: string } }
