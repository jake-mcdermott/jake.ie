// scripts/build-counties.ts
/* Build county polygons + aggregates from subdivision GeoJSON.
 *
 * Usage:
 *   npx tsx scripts/build-counties.ts \
 *     public/data/garda-subdivisions-with-crimes-fixed2.geojson \
 *     public/data/garda-counties-agg.geojson
 */

import fs from "node:fs/promises";
import path from "node:path";

import dissolve from "@turf/dissolve";
import centroid from "@turf/centroid";
import { featureCollection } from "@turf/helpers";

import type {
  Feature,
  FeatureCollection,
  Polygon,
  MultiPolygon,
} from "geojson";

/* ---------- types ---------- */

type CrimeEntry = { year: string; offence: string; value: number };

type SubProps = {
  sub_dstric: string;
  county_1: string;            // raw county label from source
  pop_by_sub?: number;
  CRIMES?: CrimeEntry[];
};

type SubGeom = Polygon | MultiPolygon;
type SubFeature = Feature<SubGeom, SubProps>;
type SubFC = FeatureCollection<SubGeom, SubProps>;

type CountyProps = {
  county_1: string;            // canonical, normalized county name
  pop_total: number;
  crimes_agg: { year: string; offence: string; value: number }[];
  totals_by_year: { year: string; total: number }[];
  centroid?: { lat: number; lng: number };
};

type CountyGeom = Polygon | MultiPolygon;
type CountyFeature = Feature<CountyGeom, CountyProps>;
type CountyFC = FeatureCollection<CountyGeom, CountyProps>;

/* ---------- normalization ---------- */

function normalizeCountyName(raw?: string): string {
  if (!raw) return "Unknown";

  // Unicode normalize + trim + collapse whitespace
  let s = raw.normalize("NFKC").trim().replace(/\s+/g, " ");

  // Title-case (simple)
  s = s
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());

  // Map known variants/aliases to canonical names
  const ALIASES: Record<string, string> = {
    // Irish → English
    "An Cabhán": "Cavan",
    "An Clár": "Clare",
    "An Longfort": "Longford",
    "An Mhumhain": "Munster", // example; keep if present in your data
    "An Mhí": "Meath",
    "An Iarmhí": "Westmeath",
    "Gaillimh": "Galway",
    "Ciarraí": "Kerry",
    "Corcaigh": "Cork",
    "An Gaillimh": "Galway",

    // English variants
    "County Galway": "Galway",
    "Co. Galway": "Galway",
    "Galway County": "Galway",
    "Galway City": "Galway",      // if source mixes city/county but you want one
    "Dublin City": "Dublin",
    "Co. Dublin": "Dublin",
    "County Dublin": "Dublin",
  };

  return ALIASES[s] ?? s;
}

/* ---------- helpers ---------- */

function groupByCounty(fc: SubFC) {
  const groups = new Map<string, SubFeature[]>();
  for (const f of fc.features) {
    const c = normalizeCountyName(f.properties?.county_1);
    const arr = groups.get(c) || [];
    arr.push(f as SubFeature);
    groups.set(c, arr);
  }
  return groups;
}

function aggregateProps(subs: SubFeature[]) {
  const pop_total = subs.reduce(
    (acc, f) => acc + (f.properties.pop_by_sub || 0),
    0
  );

  // Crimes aggregated by (year, offence)
  const byKey = new Map<string, number>(); // `${year}::${offence}`
  for (const f of subs) {
    const list = f.properties.CRIMES || [];
    for (const e of list) {
      const k = `${e.year}::${e.offence}`;
      byKey.set(k, (byKey.get(k) || 0) + (typeof e.value === "number" ? e.value : 0));
    }
  }

  const crimes_agg = Array.from(byKey.entries()).map(([k, value]) => {
    const [year, offence] = k.split("::");
    return { year, offence, value };
  });

  // Totals by year
  const totalsMap = new Map<string, number>();
  for (const { year, value } of crimes_agg) {
    totalsMap.set(year, (totalsMap.get(year) || 0) + value);
  }
  const totals_by_year = Array.from(totalsMap.entries())
    .map(([year, total]) => ({ year, total }))
    .sort((a, b) => Number(a.year) - Number(b.year));

  return { pop_total, crimes_agg, totals_by_year };
}

/* ---------- main ---------- */

async function main() {
  const [, , inPathArg, outPathArg] = process.argv;
  const inPath =
    inPathArg || "public/data/subdivs-galway.geojson";
  const outPath = outPathArg || "public/data/garda-counties-agg2.geojson";

  const raw = await fs.readFile(inPath, "utf8");
  const src = JSON.parse(raw) as SubFC;

  // Group subdivision features by normalized county name
  const groups = groupByCounty(src);

  // Minimal FC for dissolve: keep normalized county_1 + geometry
  const minimal = featureCollection<CountyGeom, { county_1: string }>(
    src.features.map((f: SubFeature) => ({
      type: "Feature",
      properties: { county_1: normalizeCountyName(f.properties.county_1) },
      geometry: f.geometry,
    }))
  );

  // Dissolve by normalized county_1 to create county polygons
  // @ts-expect-error turf typing
  const dissolvedAll = dissolve(minimal, {
    propertyName: "county_1",
  }) as FeatureCollection<CountyGeom, { county_1: string }>;

  // Index dissolved geometry by normalized county name
  const geomByCounty = new Map<string, Feature<CountyGeom, any>>();
  for (const f of dissolvedAll.features) {
    const c = normalizeCountyName(f.properties?.county_1);
    geomByCounty.set(c, f as Feature<CountyGeom>);
  }

  // Build final features with aggregated props + centroid
  const outFeatures: CountyFeature[] = [];
  for (const [county, subs] of groups.entries()) {
    const { pop_total, crimes_agg, totals_by_year } = aggregateProps(subs);
    let geom = geomByCounty.get(county);

    if (!geom) {
      // Rare fallback: dissolve just this county’s subs (normalized already)
      const oneCountyFC = featureCollection<CountyGeom>(
        subs.map((s) => ({
          type: "Feature",
          properties: {},
          geometry: s.geometry,
        }))
      );
      // @ts-expect-error turf typing
      const dissolved = dissolve(oneCountyFC) as FeatureCollection<CountyGeom>;
      const geomFallback = dissolved.features[0] as Feature<CountyGeom>;
      const cent = centroid(geomFallback);
      outFeatures.push({
        type: "Feature",
        geometry: geomFallback.geometry,
        properties: {
          county_1: county,
          pop_total,
          crimes_agg,
          totals_by_year,
          centroid: {
            lat: cent.geometry.coordinates[1],
            lng: cent.geometry.coordinates[0],
          },
        },
      });
      continue;
    }

    const cent = centroid(geom);
    outFeatures.push({
      type: "Feature",
      geometry: geom.geometry,
      properties: {
        county_1: county,
        pop_total,
        crimes_agg,
        totals_by_year,
        centroid: {
          lat: cent.geometry.coordinates[1],
          lng: cent.geometry.coordinates[0],
        },
      },
    });
  }

  // Sort for stable output
  outFeatures.sort((a, b) =>
    a.properties.county_1.localeCompare(b.properties.county_1)
  );

  const outFC: CountyFC = {
    type: "FeatureCollection",
    features: outFeatures,
  };

  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(outFC));

  // Quick sanity logs
  const srcCounties = new Set(src.features.map(f => normalizeCountyName(f.properties.county_1)));
  const dissolvedKeys = new Set(dissolvedAll.features.map(f => normalizeCountyName(f.properties?.county_1)));
  const missing = [...srcCounties].filter(k => !dissolvedKeys.has(k));
  const extra = [...dissolvedKeys].filter(k => !srcCounties.has(k));
  if (missing.length) console.warn("⚠️ Missing dissolved geometry for:", missing.join(", "));
  if (extra.length) console.warn("⚠️ Unexpected dissolved county keys:", extra.join(", "));

  console.log(
    `✓ Wrote ${outFeatures.length} counties to ${outPath} (from ${src.features.length} subdivisions)`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
