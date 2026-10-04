// app/crime/CrimeClient.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Info, BarChart3, SlidersHorizontal } from "lucide-react";

import Header from "@/components/common/Header";
import Sidebar from "@/components/crime/Sidebar";
import CrimeMap from "@/components/crime/Map";
import FeaturePanel from "@/components/crime/FeaturePanel";
import CountyPanel from "@/components/crime/CountyPanel";

import type { Feature, GeoJSONData, CountyGeoJSON } from "@/components/crime/Types";

type ViewLevel = "subdivisions" | "counties";

const HEADER_H = 56;
const MOBILE_BAR_H = 56;

const CrimeClient: React.FC = () => {
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [countyGeo, setCountyGeo] = useState<CountyGeoJSON | null>(null);

  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [selectedCrimeType, setSelectedCrimeType] = useState<string>("All");

  const [viewLevel, setViewLevel] = useState<ViewLevel>("subdivisions");
  const [activeFeature, setActiveFeature] = useState<Feature | null>(null);
  const [activeCounty, setActiveCounty] = useState<string | null>(null);

  const [expandedCounties, setExpandedCounties] = useState<Record<string, boolean>>({});
  const [visibleFeatures, setVisibleFeatures] = useState<Record<string, boolean>>({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  useEffect(() => {
    fetch("/data/garda-subdivisions-with-crimes.geojson")
      .then((res) => res.json())
      .then((data: GeoJSONData) => {
        const initial: Record<string, boolean> = {};
        data.features.forEach((f) => (initial[f.properties.sub_dstric] = true));
        setVisibleFeatures(initial);
        setGeoData(data);
      });

    fetch("/data/garda-counties-aggregate.geojson")
      .then((res) => res.json())
      .then((data: CountyGeoJSON) => setCountyGeo(data));
  }, []);

  useEffect(() => {
    if (viewLevel === "subdivisions") setActiveCounty(null);
    else setActiveFeature(null);
  }, [viewLevel]);

  // Memoize county features for the active feature panel — avoids filter on every render
  const featuresInActiveCounty = useMemo(
    () => geoData && activeFeature
      ? geoData.features.filter((f) => f.properties.county_1 === activeFeature.properties.county_1)
      : [],
    [geoData, activeFeature]
  );

  const featuresInActiveCountyPanel = useMemo(
    () => geoData && activeCounty
      ? geoData.features.filter((f) => f.properties.county_1 === activeCounty)
      : [],
    [geoData, activeCounty]
  );

  return (
    <main className="bg-[var(--background)] text-[var(--foreground)]">
      <Header breadcrumb={{ label: "Crime" }} />

      {/* Full-viewport content area pushed below fixed header */}
      <div
        className="relative overflow-hidden"
        style={{ height: `calc(100dvh - ${HEADER_H}px)`, marginTop: HEADER_H }}
      >
        {/* Mobile top bar */}
        <div
          className="md:hidden absolute inset-x-0 top-0 z-40 border-b border-[var(--border)]"
          style={{
            height: MOBILE_BAR_H,
            background: "color-mix(in srgb, var(--background) 85%, transparent)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className="flex h-full items-center justify-between px-3">
            <span className="text-[11px] tracking-wide text-[var(--text-muted)]">Navigation</span>
            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href="/crime/about"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--hover-overlay)] hover:bg-[var(--control-bg)] ring-1 ring-[var(--border)] hover:ring-[var(--control-border)] transition-colors"
              >
                <Info className="h-3.5 w-3.5 opacity-80" aria-hidden />
                <span>About</span>
              </Link>
              <Link
                href={`/crime/leaderboard?year=${encodeURIComponent(String(selectedYear))}&crime=${encodeURIComponent(selectedCrimeType)}&county=All`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--hover-overlay)] hover:bg-[var(--control-bg)] ring-1 ring-[var(--border)] hover:ring-[var(--control-border)] transition-colors"
              >
                <BarChart3 className="h-3.5 w-3.5 opacity-80" aria-hidden />
                <span>Leaderboard</span>
              </Link>
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] bg-[var(--control-bg)] hover:bg-[var(--control-border)] ring-1 ring-[var(--control-border)] hover:ring-[var(--border)] shadow-sm cursor-pointer transition-colors"
                aria-label="Open filters"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop sidebar */}
        <div className="hidden md:block absolute left-0 top-0 h-full w-[24vw] z-30 bg-[var(--surface)] border-r border-[var(--border)] shadow-2xl">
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

        {/* Map */}
        <div className="absolute left-0 right-0 bottom-0 md:top-0" style={{ top: MOBILE_BAR_H }} >
          <div className="md:ml-[24vw] h-full">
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

        {/* Mobile sidebar drawer */}
        <div
          className={`md:hidden absolute left-0 w-[90vw] bg-[var(--surface)] border-r border-[var(--border)] z-40 transform transition-transform duration-300 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
          style={{ top: MOBILE_BAR_H, height: `calc(100% - ${MOBILE_BAR_H}px)` }}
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

        {/* Mobile panels */}
        {viewLevel === "subdivisions" && activeFeature && geoData && (
          <div className="md:hidden absolute right-0 w-[90vw] z-50" style={{ top: MOBILE_BAR_H, height: `calc(100% - ${MOBILE_BAR_H}px)` }}>
            <FeaturePanel
              feature={activeFeature}
              selectedYear={selectedYear}
              onClose={() => setActiveFeature(null)}
              allFeaturesInCounty={featuresInActiveCounty}
              allFeaturesNational={geoData.features}
            />
          </div>
        )}
        {viewLevel === "counties" && activeCounty && (
          <div className="md:hidden absolute right-0 w-[90vw] z-50" style={{ top: MOBILE_BAR_H, height: `calc(100% - ${MOBILE_BAR_H}px)` }}>
            <CountyPanel
              county={activeCounty}
              featuresInCounty={featuresInActiveCountyPanel}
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
            style={{ top: MOBILE_BAR_H }}
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}
      </div>

      {/* Desktop backdrop */}
      {(activeFeature || activeCounty) && (
        <button
          aria-label="Close details"
          onClick={() => { setActiveFeature(null); setActiveCounty(null); }}
          className="hidden md:block fixed inset-x-0 bottom-0 z-40 bg-transparent"
          style={{ top: HEADER_H }}
        />
      )}

      {/* Desktop panels */}
      {viewLevel === "subdivisions" && activeFeature && geoData && (
        <div
          className="hidden md:block fixed right-0 z-50"
          style={{ top: HEADER_H, height: `calc(100dvh - ${HEADER_H}px)`, width: "clamp(420px, 40vw, 720px)" }}
        >
          <FeaturePanel
            feature={activeFeature}
            selectedYear={selectedYear}
            onClose={() => setActiveFeature(null)}
            allFeaturesInCounty={featuresInActiveCounty}
            allFeaturesNational={geoData.features}
          />
        </div>
      )}
      {viewLevel === "counties" && activeCounty && (
        <div
          className="hidden md:block fixed right-0 z-50"
          style={{ top: HEADER_H, height: `calc(100dvh - ${HEADER_H}px)`, width: "clamp(420px, 40vw, 720px)" }}
        >
          <CountyPanel
            county={activeCounty}
            featuresInCounty={featuresInActiveCountyPanel}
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
