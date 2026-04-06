// components/crime/Sidebar.tsx
"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import type { GeoJSONData, Feature } from "./Types";
import { ArrowRight } from "lucide-react";

type ViewLevel = "subdivisions" | "counties";

interface SidebarProps {
  geoData: GeoJSONData | null;
  selectedYear: number;
  selectedCrimeType: string;
  expandedCounties: Record<string, boolean>;
  visibleFeatures: Record<string, boolean>;
  setSelectedYear: (year: number) => void;
  setSelectedCrimeType: (type: string) => void;
  setExpandedCounties: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  setVisibleFeatures: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  viewLevel: ViewLevel;
  setViewLevel: (v: ViewLevel) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  geoData,
  selectedYear,
  selectedCrimeType,
  expandedCounties,
  visibleFeatures,
  setSelectedYear,
  setSelectedCrimeType,
  setExpandedCounties,
  setVisibleFeatures,
  viewLevel,
  setViewLevel,
  mobileOpen,
  setMobileOpen,
}) => {
  const counties = useMemo(
    () => (geoData ? [...new Set(geoData.features.map((f) => f.properties.county_1))].sort() : []),
    [geoData]
  );

  const crimeTypes = useMemo(() => {
    if (!geoData) return ["All"];
    const set = new Set<string>();
    for (const f of geoData.features) {
      for (const c of f.properties.CRIMES || []) set.add(c.offence);
    }
    return ["All", ...Array.from(set).sort()];
  }, [geoData]);

  // Keyed by county so each list is stable between renders
  const subdivisionsByCounty = useMemo(() => {
    const map: Record<string, Feature[]> = {};
    if (!geoData) return map;
    for (const f of geoData.features) {
      const c = f.properties.county_1;
      if (!map[c]) map[c] = [];
      map[c].push(f);
    }
    return map;
  }, [geoData]);

  const countySubdivisions = (county: string): Feature[] => subdivisionsByCounty[county] ?? [];

  const toggleCounty = (county: string, visible: boolean) => {
    if (!geoData) return;
    const next = { ...visibleFeatures };
    for (const f of geoData.features) {
      if (f.properties.county_1 === county) next[f.properties.sub_dstric] = visible;
    }
    setVisibleFeatures(next);
  };

  const toggleSubdivision = (name: string) =>
    setVisibleFeatures((prev) => ({ ...prev, [name]: !prev[name] }));

  const setAllVisible = (visible: boolean) => {
    if (!geoData) return;
    const next: Record<string, boolean> = {};
    for (const f of geoData.features) next[f.properties.sub_dstric] = visible;
    setVisibleFeatures(next);
  };

  return (
    <aside className="h-full w-full overflow-y-auto">
      {/* Mobile drawer header */}
      <div className="md:hidden sticky top-0 z-10 bg-zinc-950 backdrop-blur px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-sm text-gray-300">Filters</span>
        <button className="text-zinc-400 hover:text-white px-2 py-1 rounded hover:bg-white/5 cursor-pointer" onClick={() => setMobileOpen(false)}>
          ✕
        </button>
      </div>

      <div className="p-6 space-y-6 bg-zinc-950">
        {/* Intro */}
        <div>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-white">Ireland Crime Dashboard</h1>
          <p className="text-sm text-gray-400">A visual breakdown of recorded crime across Garda subdivisions.</p>

          <p className="text-xs text-gray-500">
            Sources: An Garda Síochána &amp; CSO.
          </p>

          <Link href="/crime/about" className="block text-sm text-blue-400 hover:underline">
            Info about this project <ArrowRight className="inline-block w-4 h-4" />
          </Link>

          <Link
            href={`/crime/leaderboard?year=${encodeURIComponent(String(selectedYear))}&crime=${encodeURIComponent(selectedCrimeType)}&county=All`}
            className="block text-sm text-blue-400 hover:underline"
          >
            View the leaderboard <ArrowRight className="inline-block w-4 h-4" />
          </Link>
        </div>


          {/* Legend */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
              <span>High crime</span>
              <span>Low crime</span>
            </div>
            <div role="img" aria-label="Color legend" className="h-2 w-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400" />
          </div>
        </div>

        {/* View toggle */}
        <div>
          <label className="block text-sm text-gray-300 mb-1">View</label>
          <div className="inline-flex rounded-md overflow-hidden ring-1 ring-zinc-700">
            <button
              onClick={() => setViewLevel("subdivisions")}
              className={`px-3 py-1.5 text-sm cursor-pointer ${viewLevel === "subdivisions" ? "bg-zinc-200 text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"}`}
            >
              Subdivisions
            </button>
            <button
              onClick={() => setViewLevel("counties")}
              className={`px-3 py-1.5 text-sm cursor-pointer border-l border-zinc-700 ${viewLevel === "counties" ? "bg-zinc-200 text-black" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"}`}
            >
              Counties
            </button>
          </div>
        </div>

        {/* Global toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setAllVisible(true)} className="text-xs rounded-md px-2.5 py-1 bg-zinc-800 border border-zinc-700 text-zinc-200 hover:bg-zinc-700 cursor-pointer">
            Show all
          </button>
          <button onClick={() => setAllVisible(false)} className="text-xs rounded-md px-2.5 py-1 bg-zinc-800 border border-zinc-700 text-zinc-200 hover:bg-zinc-700 cursor-pointer">
            Hide all
          </button>
        </div>

        {/* Year */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Year</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm cursor-pointer"
          >
            {Array.from({ length: 11 }, (_, i) => 2014 + i).map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        {/* Crime Type */}
        <div>
          <label className="text-sm text-gray-300 block mb-1">Crime Type</label>
          <select
            value={selectedCrimeType}
            onChange={(e) => setSelectedCrimeType(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded px-3 py-2 text-sm cursor-pointer"
          >
            {crimeTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
          </select>
        </div>

        {/* Counties & Subdivisions checklist */}
        <div aria-disabled={viewLevel === "counties"} className={viewLevel === "counties" ? "opacity-60 pointer-events-none" : ""}>
          <label className="text-sm text-gray-300 block mb-2">Counties</label>
          <div className="space-y-3">
            {counties.map((county) => {
              const subs = countySubdivisions(county);
              const total = subs.length;
              const visibleCount = subs.reduce(
                (acc, f) => acc + (visibleFeatures[f.properties.sub_dstric] ? 1 : 0),
                0
              );
              const allOn = total > 0 && visibleCount === total;
              const allOff = visibleCount === 0;

              return (
                <div key={county} className="rounded-md">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setExpandedCounties((prev) => ({ ...prev, [county]: !prev[county] }))}
                      className="text-left font-medium text-gray-200 hover:text-white cursor-pointer"
                    >
                      {county}
                    </button>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded border ${
                          allOn
                            ? "text-emerald-300 border-emerald-700/40 bg-emerald-900/10"
                            : allOff
                            ? "text-zinc-400 border-zinc-700/40 bg-zinc-900/30"
                            : "text-amber-300 border-amber-700/40 bg-amber-900/10"
                        }`}
                        title={`${visibleCount} / ${total} visible`}
                      >
                        {visibleCount}/{total}
                      </span>
                      <button onClick={() => toggleCounty(county, true)} className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 hover:bg-zinc-700 cursor-pointer">
                        Show
                      </button>
                      <button onClick={() => toggleCounty(county, false)} className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 hover:bg-zinc-700 cursor-pointer">
                        Hide
                      </button>
                      <button
                        onClick={() => setExpandedCounties((prev) => ({ ...prev, [county]: !prev[county] }))}
                        className="text-[11px] text-blue-300 hover:text-blue-200 cursor-pointer"
                        aria-label={expandedCounties[county] ? "Collapse" : "Expand"}
                        title={expandedCounties[county] ? "Collapse list" : "Expand list"}
                      >
                        {expandedCounties[county] ? "−" : "+"}
                      </button>
                    </div>
                  </div>

                  {expandedCounties[county] && (
                    <div className="mt-2 space-y-1 pl-2">
                      {subs.map((f) => (
                        <label key={f.properties.sub_dstric} className="flex items-center space-x-2 text-sm text-gray-300 cursor-pointer">
                          <input
                            type="checkbox"
                            className="accent-blue-500 cursor-pointer"
                            checked={!!visibleFeatures[f.properties.sub_dstric]}
                            onChange={() => toggleSubdivision(f.properties.sub_dstric)}
                          />
                          <span className="truncate">{f.properties.sub_dstric}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-gray-500 pt-4 border-t border-zinc-800">
          Data © An Garda Síochána & CSO ·{" "}
          <a href="https://jake.ie" className="text-blue-400 hover:underline">Built by Jake</a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
