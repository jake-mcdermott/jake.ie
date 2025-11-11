// app/crime/CrimeClient.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Info, BarChart3, SlidersHorizontal } from "lucide-react";

import Header from "@/components/common/Header";
import Sidebar from "@/components/crime/Sidebar";
import CrimeMap from "@/components/crime/Map";
import FeaturePanel from "@/components/crime/FeaturePanel";
import CountyPanel from "@/components/crime/CountyPanel";

import type {
  Feature,
  GeoJSONData,
  CountyGeoJSON,
} from "@/components/crime/Types";

type ViewLevel = "subdivisions" | "counties";

const MOBILE_BAR_H = 56;
const GLOBAL_HEADER_H = 56;

const CrimeClient: React.FC = () => {
  // data
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [countyGeo, setCountyGeo] = useState<CountyGeoJSON | null>(null);

  // filters
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [selectedCrimeType, setSelectedCrimeType] = useState<string>("All");

  // view & selections
  const [viewLevel, setViewLevel] = useState<ViewLevel>("subdivisions");
  const [activeFeature, setActiveFeature] = useState<Feature | null>(null);
  const [activeCounty, setActiveCounty] = useState<string | null>(null);

  // sidebar state
  const [expandedCounties, setExpandedCounties] = useState<Record<string, boolean>>({});
  const [visibleFeatures, setVisibleFeatures] = useState<Record<string, boolean>>({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  // load data
  useEffect(() => {
    // subdivisions
    fetch("/data/garda-subdivisions-with-crimes-fixed2.geojson")
      .then((res) => res.json())
      .then((data: GeoJSONData) => {
        const initial: Record<string, boolean> = {};
        data.features.forEach((f) => (initial[f.properties.sub_dstric] = true));
        setVisibleFeatures(initial);
        setGeoData(data);
      });

    // precomputed counties (built by scripts/build-counties.ts)
    fetch("/data/garda-counties-agg2.geojson")
      .then((res) => res.json())
      .then((data: CountyGeoJSON) => setCountyGeo(data));
  }, []);

  // Close the “other” panel when switching views
  useEffect(() => {
    if (viewLevel === "subdivisions") setActiveCounty(null);
    else setActiveFeature(null);
  }, [viewLevel]);

  const panelOpen = viewLevel === "subdivisions" ? !!activeFeature : !!activeCounty;

  return (
    <main className="bg-black text-white">
      <Header />

      <div className="relative h-[calc(100dvh-56px)] overflow-hidden">
        {/* Mobile top bar */}
        <div
          className="md:hidden absolute inset-x-0 top-0 h-[56px] z-40 border-b border-white/10"
          style={{
            background: "color-mix(in oklab, #0b0b0c 85%, transparent)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            className="flex h-full items-center justify-between"
            style={{
              padding: "0 12px",
              paddingRight: "max(env(safe-area-inset-right), 12px)",
            }}
          >
            <span className="text-[11px] tracking-wide text-zinc-400">Navigation</span>

            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href="/crime/about"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs
                           text-zinc-200 hover:text-white bg-white/5 hover:bg-white/8
                           ring-1 ring-white/10 hover:ring-white/20 transition-colors"
              >
                <Info className="h-3.5 w-3.5 opacity-80" aria-hidden />
                <span>About</span>
              </Link>

              <Link
                href={`/crime/leaderboard?year=${encodeURIComponent(String(selectedYear))}&crime=${encodeURIComponent(
                  selectedCrimeType
                )}&county=All`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs
                           text-zinc-200 hover:text-white bg-white/5 hover:bg-white/8
                           ring-1 ring-white/10 hover:ring-white/20 transition-colors"
              >
                <BarChart3 className="h-3.5 w-3.5 opacity-80" aria-hidden />
                <span>Leaderboard</span>
              </Link>

              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs
                           text-white bg-zinc-800/80 hover:bg-zinc-700
                           ring-1 ring-zinc-700/60 hover:ring-zinc-600/70
                           shadow-sm cursor-pointer transition-colors"
                aria-label="Open filters"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop sidebar */}
        <div className="hidden md:block absolute left-0 top-0 h-full w-[24vw] z-30 bg-zinc-900 border-r border-zinc-800 shadow-2xl">
          <Sidebar
            geoData={geoData}
            selectedYear={selectedYear}
            selectedCrimeType={selectedCrimeType}
            expandedCounties={expandedCounties}
            visibleFeatures={visibleFeatures}
            setSelectedYear={setSelectedYear}
            setSelectedCrimeType={setSelectedCrimeType}
            setExpandedCounties={setExpandedCounties}
            setVisibleFeatures={setVisibleFeatures}
            viewLevel={viewLevel}
            setViewLevel={setViewLevel}
            mobileOpen={false}
            setMobileOpen={() => {}}
          />
        </div>

        {/* Map column */}
        <div className="relative h-full w-full md:ml-[24vw]">
          <div className="absolute left-0 right-0 bottom-0 md:top-0 top-[56px] z-0">
            <CrimeMap
              geoData={geoData}
              countyGeo={countyGeo}
              selectedYear={selectedYear}
              selectedCrimeType={selectedCrimeType}
              visibleFeatures={visibleFeatures}
              setActiveFeature={setActiveFeature}
              onCountySelect={setActiveCounty}
              viewLevel={viewLevel}
            />
          </div>
        </div>

        {/* Mobile sidebar */}
        <div
          className={`
            md:hidden absolute left-0 top-[56px]
            h-[calc(100%-56px)] w-[90vw]
            bg-zinc-900 border-r border-zinc-800 z-40 transform transition-transform duration-300
            ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}
          `}
        >
          <Sidebar
            geoData={geoData}
            selectedYear={selectedYear}
            selectedCrimeType={selectedCrimeType}
            expandedCounties={expandedCounties}
            visibleFeatures={visibleFeatures}
            setSelectedYear={setSelectedYear}
            setSelectedCrimeType={setSelectedCrimeType}
            setExpandedCounties={setExpandedCounties}
            setVisibleFeatures={setVisibleFeatures}
            viewLevel={viewLevel}
            setViewLevel={setViewLevel}
            mobileOpen={mobileSidebarOpen}
            setMobileOpen={setMobileSidebarOpen}
          />
        </div>

        {/* Mobile subdivision panel */}
        {viewLevel === "subdivisions" && activeFeature && geoData && (
          <div className="md:hidden absolute right-0 top-[56px] h-[calc(100%-56px)] w-[90vw] z-50">
            <FeaturePanel
              feature={activeFeature}
              selectedYear={selectedYear}
              onClose={() => setActiveFeature(null)}
              allFeaturesInCounty={geoData.features.filter(
                (f) => f.properties.county_1 === activeFeature.properties.county_1
              )}
              allFeaturesNational={geoData.features}
            />
          </div>
        )}

        {/* Mobile county panel */}
        {viewLevel === "counties" && activeCounty && geoData && (
          <div className="md:hidden absolute right-0 top-[56px] h-[calc(100%-56px)] w-[90vw] z-50">
            <CountyPanel
              county={activeCounty}
              featuresInCounty={geoData.features.filter((f) => f.properties.county_1 === activeCounty)}
              selectedYear={selectedYear}
              selectedCrimeType={selectedCrimeType}
              onClose={() => setActiveCounty(null)}
            />
          </div>
        )}

        {/* Mobile backdrop */}
        {mobileSidebarOpen && (
          <div
            className="md:hidden absolute inset-x-0 bottom-0 z-30 bg-black/50"
            style={{ top: `${MOBILE_BAR_H}px` }}
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}
      </div>

      {/* Desktop backdrop to close panels */}
      {(activeFeature || activeCounty) && (
        <button
          aria-label="Close details"
          onClick={() => {
            setActiveFeature(null);
            setActiveCounty(null);
          }}
          className="hidden md:block fixed inset-x-0 bottom-0 z-40 bg-transparent"
          style={{ top: GLOBAL_HEADER_H }}
        />
      )}

      {/* Desktop fixed panels */}
      {viewLevel === "subdivisions" && activeFeature && geoData && (
        <div
          className="hidden md:block fixed right-0 z-50"
          style={{
            top: GLOBAL_HEADER_H,
            height: `calc(100dvh - ${GLOBAL_HEADER_H}px)`,
            width: "clamp(420px, 40vw, 720px)",
          }}
        >
          <FeaturePanel
            feature={activeFeature}
            selectedYear={selectedYear}
            onClose={() => setActiveFeature(null)}
            allFeaturesInCounty={geoData.features.filter(
              (f) => f.properties.county_1 === activeFeature.properties.county_1
            )}
            allFeaturesNational={geoData.features}
          />
        </div>
      )}

      {viewLevel === "counties" && activeCounty && geoData && (
        <div
          className="hidden md:block fixed right-0 z-50"
          style={{
            top: GLOBAL_HEADER_H,
            height: `calc(100dvh - ${GLOBAL_HEADER_H}px)`,
            width: "clamp(420px, 40vw, 720px)",
          }}
        >
          <CountyPanel
            county={activeCounty}
            featuresInCounty={geoData.features.filter((f) => f.properties.county_1 === activeCounty)}
            selectedYear={selectedYear}
            selectedCrimeType={selectedCrimeType}
            onClose={() => setActiveCounty(null)}
          />
        </div>
      )}
    </main>
  );
};

export default CrimeClient;
