// app/crime/leaderboard/LeaderboardClient.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, ReadonlyURLSearchParams } from "next/navigation";
import type { GeoJSONData, Feature } from "@/components/crime/Types";

type Level = "subdivisions" | "counties";
type Order = "worst" | "best";

type Row = {
  rank: number;
  name: string;     // subdivision or county
  county?: string;  // present for subdivision rows
  total: number;
  perK: number;
};

const DATA_URL = "/data/garda-subdivisions-with-crimes.geojson";
const POP_MIN = 200;
const DEFAULTS = {
  year: 2024,
  crime: "All",
  county: "All",
  level: "subdivisions" as Level,
  order: "worst" as Order,
};

const getCrimeTotal = (f: Feature, year: number, offence: string) => {
  const list = f.properties.CRIMES || [];
  return list.reduce((sum, e) => {
    if (e.year !== String(year)) return sum;
    if (offence !== "All" && e.offence !== offence) return sum;
    return sum + (typeof e.value === "number" ? e.value : 0);
  }, 0);
};

const perCapita = (total: number, pop?: number) =>
  pop && pop > 0 ? (total / pop) * 1000 : 0;

const medal = (rank: number) =>
  rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "";

// Accept both URLSearchParams and ReadonlyURLSearchParams
const readParams = (sp: URLSearchParams | ReadonlyURLSearchParams) => {
  const yearStr = sp.get("year");
  const year = yearStr && !Number.isNaN(Number(yearStr)) ? Number(yearStr) : DEFAULTS.year;

  const crime = sp.get("crime") || DEFAULTS.crime;
  const level = (sp.get("level") as Level) || DEFAULTS.level;
  const order = (sp.get("order") as Order) || DEFAULTS.order;

  // County only applies to subdivision mode
  const county = level === "subdivisions" ? (sp.get("county") || DEFAULTS.county) : "All";

  return { year, crime, county, level, order };
};

const LeaderboardClient: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = readParams(searchParams);

  const [geo, setGeo] = useState<GeoJSONData | null>(null);
  const [year, setYear] = useState<number>(initial.year);
  const [crime, setCrime] = useState<string>(initial.crime);
  const [county, setCounty] = useState<string>(initial.county);
  const [level, setLevel] = useState<Level>(initial.level);
  const [order, setOrder] = useState<Order>(initial.order);

  useEffect(() => {
    fetch(DATA_URL).then(r => r.json()).then((d: GeoJSONData) => setGeo(d));
  }, []);

  // Keep state in sync if URL changes externally
  useEffect(() => {
    const next = readParams(searchParams);
    const desiredCounty = next.level === "subdivisions" ? next.county : "All";

    if (next.year !== year) setYear(next.year);
    if (next.crime !== crime) setCrime(next.crime);
    if (next.level !== level) setLevel(next.level);
    if (next.order !== order) setOrder(next.order);
    if (desiredCounty !== county) setCounty(desiredCounty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Push state -> URL (shallow) when the user changes filters
  useEffect(() => {
    const sp = new URLSearchParams();
    sp.set("year", String(year));
    sp.set("crime", crime);
    sp.set("level", level);
    sp.set("order", order);
    if (level === "subdivisions") sp.set("county", county);

    const desired = sp.toString();
    const current = searchParams.toString();
    if (desired !== current) {
      router.replace(`/crime/leaderboard?${desired}`, { scroll: false });
    }
  }, [year, crime, county, level, order, router, searchParams]);

  // Selectors
  const counties = useMemo(() => {
    if (!geo) return [];
    return [...new Set(geo.features.map(f => f.properties.county_1))].sort();
  }, [geo]);

  const offences = useMemo(() => {
    if (!geo) return ["All"];
    const set = new Set<string>();
    geo.features.forEach(f => (f.properties.CRIMES || []).forEach(c => set.add(c.offence)));
    return ["All", ...Array.from(set).sort()];
  }, [geo]);

  // Build rows
  const rows: Row[] = useMemo(() => {
    if (!geo) return [];

    if (level === "subdivisions") {
      const inScope =
        county === "All" ? geo.features : geo.features.filter(f => f.properties.county_1 === county);

      const raw: Array<Omit<Row, "rank">> = inScope.map(f => {
        const total = getCrimeTotal(f, year, crime);
        const pop = f.properties.pop_by_sub;
        const perK = perCapita(total, pop);
        return {
          name: f.properties.sub_dstric,
          county: f.properties.county_1,
          total,
          perK: pop && pop >= POP_MIN && total > 0 ? perK : 0,
        };
      });

      const filtered = raw.filter(r => r.perK > 0);
      const sorted = filtered.sort((a, b) =>
        order === "worst" ? b.perK - a.perK : a.perK - b.perK
      );

      return sorted.map((r, i) => ({ ...r, rank: i + 1 }));
    }

    // County mode — aggregate
    const byCounty = new Map<string, { total: number; pop: number }>();
    for (const f of (geo?.features || [])) {
      const cty = f.properties.county_1;
      const pop = f.properties.pop_by_sub || 0;
      const tot = getCrimeTotal(f, year, crime);
      const acc = byCounty.get(cty) || { total: 0, pop: 0 };
      acc.total += tot;
      acc.pop += pop;
      byCounty.set(cty, acc);
    }

    const aggregated: Array<Omit<Row, "rank" | "county">> = Array.from(byCounty.entries()).map(
      ([cty, { total, pop }]) => ({ name: cty, total, perK: perCapita(total, pop) })
    );

    const filtered = aggregated.filter(r => r.perK > 0);
    const sorted = filtered.sort((a, b) =>
      order === "worst" ? b.perK - a.perK : a.perK - b.perK
    );

    return sorted.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [geo, level, county, year, crime, order]);

  const isSubs = level === "subdivisions";

  return (
    <>
      {/* Title + blurb above the filters */}
      <div className="bg-[var(--surface)] border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <h1 className="text-base md:text-lg font-semibold tracking-tight">
              Irish Crime Leaderboard
            </h1>
          </div>

          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Per-capita rankings (incidents per 1,000 residents). Data compiled from the{" "}
            <span className="whitespace-nowrap">Central Statistics Office (CSO)</span> and{" "}
            <span className="whitespace-nowrap">An Garda Síochána</span>. Methodology and caveats are
            detailed on the{" "}
            <Link
              href="/crime/about"
              className="text-[var(--accent-light)] hover:opacity-80 underline underline-offset-2"
            >
              About
            </Link>{" "}
            page.
          </p>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Explore the full{" "}
            <Link
              href={"/crime"}
              className="text-[var(--accent-light)] hover:opacity-80 underline underline-offset-2"
            >
              map
            </Link>{" "}
            page.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="top-14 pt-8 z-40 bg-[color-mix(in_srgb,var(--background)_70%,transparent)] backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <label className="text-sm">
              <span className="block mb-1 text-[var(--text-muted)]">Level</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as Level)}
                className="w-full bg-[var(--control-bg)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--control-border)]"
              >
                <option value="subdivisions">Subdivisions</option>
                <option value="counties">Counties</option>
              </select>
            </label>

            <label className="text-sm">
              <span className="block mb-1 text-[var(--text-muted)]">Year</span>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full bg-[var(--control-bg)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--control-border)]"
              >
                {Array.from({ length: 11 }, (_, i) => 2014 + i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              <span className="block mb-1 text-[var(--text-muted)]">Crime</span>
              <select
                value={crime}
                onChange={(e) => setCrime(e.target.value)}
                className="w-full bg-[var(--control-bg)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--control-border)]"
              >
                {offences.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>

            <label className={`text-sm ${!isSubs ? "opacity-50" : ""}`}>
              <span className="block mb-1 text-[var(--text-muted)]">Scope</span>
              <select
                value={isSubs ? county : "All"}
                onChange={(e) => setCounty(e.target.value)}
                disabled={!isSubs}
                className="w-full bg-[var(--control-bg)] rounded px-3 py-2 text-sm disabled:opacity-60 focus:outline-none focus:ring-1 focus:ring-[var(--control-border)]"
              >
                <option value="All">National (all counties)</option>
                {counties.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              <span className="block mb-1 text-[var(--text-muted)]">Order</span>
              <select
                value={order}
                onChange={(e) => setOrder(e.target.value as Order)}
                className="w-full bg-[var(--control-bg)] rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--control-border)]"
              >
                <option value="worst">Worst first</option>
                <option value="best">Best first</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="overflow-x-auto rounded-lg bg-[var(--surface-alt)]">
          <table className="w-full text-sm">
            <thead className="text-[var(--text-muted)]">
              <tr className="h-9">
                <th className="text-left px-3 font-normal w-16">Rank</th>
                <th className="text-left px-3 font-normal">
                  {isSubs ? "Subdivision" : "County"}
                </th>
                {isSubs && <th className="text-left px-3 font-normal">County</th>}
                <th className="text-right px-3 font-normal">Crimes Per 1k</th>
                <th className="text-right px-3 font-normal">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={isSubs ? 5 : 4}
                    className="px-3 py-8 text-center text-[var(--text-muted)]"
                  >
                    {geo ? "No results for these filters." : "Loading…"}
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr
                  key={`${r.rank}-${r.name}`}
                  className="hover:bg-[var(--surface-alt)] transition-colors"
                >
                  <td className="px-3 py-2 font-medium">
                    <span className="inline-flex items-center gap-1">
                      {r.rank <= 3 ? medal(r.rank) : null}
                      {r.rank}
                    </span>
                  </td>
                  <td className="px-3 py-2">{r.name}</td>
                  {isSubs && <td className="px-3 py-2">{r.county}</td>}
                  <td className="px-3 py-2 text-right">{r.perK.toFixed(2)}</td>
                  <td className="px-3 py-2 text-right">
                    {r.total.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] text-[var(--text-muted)]">
          Per-capita = incidents per 1,000 residents. Subdivisions with population &lt;{" "}
          {POP_MIN.toLocaleString()} or 0 incidents are omitted.
        </p>
      </div>
    </>
  );
};

export default LeaderboardClient;
