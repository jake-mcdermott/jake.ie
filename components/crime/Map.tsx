// components/crime/Map.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Feature, GeoJSONData, CountyGeoJSON, CountyFeature } from "./Types";
import type L from "leaflet";

// React-Leaflet (CSR only)
const MapContainer = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer    = dynamic(() => import("react-leaflet").then(m => m.TileLayer),    { ssr: false });
const GeoJSONComp  = dynamic(() => import("react-leaflet").then(m => m.GeoJSON),      { ssr: false });

type ViewLevel = "subdivisions" | "counties";

interface CrimeMapProps {
  geoData: GeoJSONData | null;
  countyGeo: CountyGeoJSON | null;                 // ← NEW
  selectedYear: number;
  selectedCrimeType: string;
  visibleFeatures: Record<string, boolean>;
  setActiveFeature: (f: Feature | null) => void;
  onCountySelect: (countyName: string | null) => void;
  viewLevel: ViewLevel;
}

const DESKTOP_MIN = 768;
const INITIAL_CENTER_DESKTOP: [number, number] = [53.5, -6.6];
const INITIAL_CENTER_MOBILE:  [number, number] = [53.5, -8.5];
const INITIAL_ZOOM = 7;

/* ---------- helpers ---------- */

const getCrimeTotal = (feature: Feature, year: number, offence: string): number => {
  const crimes = feature.properties.CRIMES || [];
  return crimes.reduce((sum, entry) => {
    if (entry.year !== String(year)) return sum;
    if (offence !== "All" && entry.offence !== offence) return sum;
    const v = typeof entry.value === "number" ? entry.value : 0;
    return sum + v;
  }, 0);
};

const getCountyTotal = (county: CountyFeature["properties"], year: number, offence: string) => {
  if (offence === "All") {
    const rec = county.totals_by_year.find((t) => t.year === String(year));
    return rec ? rec.total : 0;
  }
  return (county.crimes_agg || [])
    .filter((e) => e.year === String(year) && e.offence === offence)
    .reduce((s, e) => s + (typeof e.value === "number" ? e.value : 0), 0);
};

const perK = (total: number, pop: number | undefined | null) =>
  pop && pop > 0 ? (total / pop) * 1000 : null;

const PALETTE = ["#22c55e", "#65a30d", "#a3e635", "#facc15", "#f59e0b", "#ef4444", "#b91c1c"];

const makeBreaks = (sortedVals: number[]) => {
  if (!sortedVals.length) return [0,0,0,0,0,0,0];
  const p = (q: number) => sortedVals[Math.min(sortedVals.length - 1, Math.floor((sortedVals.length - 1) * q))];
  const cap = p(0.90);
  const domain = sortedVals.map(v => Math.min(v, cap)).sort((a,b)=>a-b);
  const q = (qv: number) => domain[Math.min(domain.length - 1, Math.floor((domain.length - 1) * qv))];
  return [q(0.15), q(0.30), q(0.45), q(0.60), q(0.75), q(0.90), q(1.00)];
};

const pickColor = (v: number | null, breaks: number[]) => {
  if (v === null || !Number.isFinite(v) || v <= 0) return "#111827";
  for (let i = 0; i < breaks.length; i++) {
    if (v <= breaks[i]) return PALETTE[i];
  }
  return PALETTE[PALETTE.length - 1];
};

/* ---------- component ---------- */

const CrimeMap: React.FC<CrimeMapProps> = ({
  geoData,
  countyGeo,
  selectedYear,
  selectedCrimeType,
  visibleFeatures,
  setActiveFeature,
  onCountySelect,
  viewLevel,
}) => {
  const [initialCenter, setInitialCenter] = useState<[number, number]>(INITIAL_CENTER_MOBILE);
  useEffect(() => {
    setInitialCenter(window.innerWidth >= DESKTOP_MIN ? INITIAL_CENTER_DESKTOP : INITIAL_CENTER_MOBILE);
  }, []);

  const mapRef = useRef<L.Map | null>(null);
  const labelsRef = useRef<L.TileLayer | null>(null);

  // Subdivision perK values (for quantiles when in subdivision view / backing heat)
  const perKValuesSub = useMemo(() => {
    if (!geoData) return [] as number[];
    const vals: number[] = [];
    for (const f of geoData.features) {
      const name = f.properties.sub_dstric;
      if (visibleFeatures[name] === false) continue;
      const total = getCrimeTotal(f, selectedYear, selectedCrimeType);
      const v = perK(total, f.properties.pop_by_sub);
      if (v && v > 0) vals.push(v);
    }
    return vals.sort((a,b)=>a-b);
  }, [geoData, visibleFeatures, selectedYear, selectedCrimeType]);

  // County perK values (use precomputed county props)
  const countyPerKByName = useMemo(() => {
    const map = new Map<string, number>();
    const vals: number[] = [];
    if (countyGeo) {
      for (const f of countyGeo.features) {
        const tot = getCountyTotal(f.properties, selectedYear, selectedCrimeType);
        const v = perK(tot, f.properties.pop_total) || 0;
        map.set(f.properties.county_1, v);
        if (v > 0) vals.push(v);
      }
    }
    vals.sort((a,b)=>a-b);
    return { map, vals };
  }, [countyGeo, selectedYear, selectedCrimeType]);

  const breaksSub    = useMemo(() => makeBreaks(perKValuesSub), [perKValuesSub]);
  const breaksCounty = useMemo(() => makeBreaks(countyPerKByName.vals), [countyPerKByName.vals]);

  // --- styles (stable references via useCallback to avoid Leaflet full re-renders)

  const OUTLINE_COLOR = "#27272a";
  const HOVER_COLOR   = "#f5f5f4";

  const countyOutlineStyle: L.PathOptions = useMemo(() => ({
    fillOpacity: 0,
    color: "#000000",
    weight: 1.2,
    opacity: 0.95,
  }), []);

  const subdivisionStyle = useCallback((feature: Feature): L.PathOptions => {
    const visible = visibleFeatures[feature.properties.sub_dstric] !== false;

    let value: number | null;
    if (viewLevel === "subdivisions") {
      const tot = getCrimeTotal(feature, selectedYear, selectedCrimeType);
      value = perK(tot, feature.properties.pop_by_sub);
    } else {
      const cty = feature.properties.county_1;
      value = countyPerKByName.map.get(cty) ?? null;
    }

    const fill = visible
      ? pickColor(value, viewLevel === "subdivisions" ? breaksSub : breaksCounty)
      : "#0b0f19";

    return {
      fillColor: fill,
      fillOpacity: visible ? (value === null ? 0.25 : 0.72) : 0.0,
      color: OUTLINE_COLOR,
      opacity: visible ? 0.6 : 0.0,
      weight: visible ? 0.7 : 0,
    };
  }, [visibleFeatures, viewLevel, selectedYear, selectedCrimeType, countyPerKByName.map, breaksSub, breaksCounty]);

  const onEachSubdivision = useCallback((feature: Feature, layer: L.Layer) => {
    if (viewLevel === "counties") return;
    layer.on({
      click: () => {
        if (visibleFeatures[feature.properties.sub_dstric] !== false) {
          onCountySelect(null);
          setActiveFeature(feature);
        }
      },
      mouseover: function () {
        (this as L.Path).setStyle({ color: HOVER_COLOR, weight: 1.4, opacity: 0.9 });
      },
      mouseout: function () {
        (this as L.Path).setStyle({ color: OUTLINE_COLOR, weight: 0.7, opacity: 0.6 });
      },
    });
  }, [viewLevel, visibleFeatures, onCountySelect, setActiveFeature]);

  const onEachCounty = useCallback((feature: CountyFeature, layer: L.Layer) => {
    const countyName = feature.properties?.county_1;
    if (!countyName) return;
    layer.on({
      click: () => {
        onCountySelect(countyName);
        setActiveFeature(null);
      },
      mouseover: function () {
        const el = (this as any).getElement?.();
        if (el) el.style.cursor = "pointer";
        (this as L.Path).setStyle({ color: "#111111", weight: 2.0, opacity: 1 });
      },
      mouseout: function () {
        (this as L.Path).setStyle(countyOutlineStyle);
      },
    });
  }, [onCountySelect, setActiveFeature, countyOutlineStyle]);

  // Memoize filtered subdivision data so GeoJSON doesn't get a new object every render
  const filteredSubdivData = useMemo(() => {
    if (!geoData) return null;
    return {
      ...geoData,
      features: geoData.features.filter((f) => visibleFeatures[f.properties.sub_dstric] !== false),
    };
  }, [geoData, visibleFeatures]);

  // Fade labels overlay with zoom: 9→11 fade; hidden ≥11
  useEffect(() => {
    const map = mapRef.current;
    const labels = labelsRef.current;
    if (!map || !labels) return;

    const handleZoom = () => {
      const z = map.getZoom();
      const opacity = z >= 11 ? 0 : z <= 9 ? 1 : 1 - (z - 9) / 2;
      labels.setOpacity(opacity);
    };

    map.on("zoomend", handleZoom);
    handleZoom();
    return () => { map.off("zoomend", handleZoom); };
  }, []);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={initialCenter}
        zoom={INITIAL_ZOOM}
        zoomControl={false}
        className="h-full w-full"
      >
        {/* CARTO Voyager (no labels) */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        {/* Labels overlay */}
        <TileLayer
          ref={labelsRef as React.RefObject<L.TileLayer>}
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
          zIndex={1000}
          opacity={1}
          maxNativeZoom={20}
          maxZoom={20}
        />

        {/* Subdivision polygons (color backing) */}
        {filteredSubdivData && (
          <GeoJSONComp
            data={filteredSubdivData as any}
            style={subdivisionStyle as any}
            onEachFeature={onEachSubdivision as any}
          />
        )}

        {/* Always-on county outlines, black */}
        {countyGeo && (
          <GeoJSONComp
            data={countyGeo as any}
            interactive={false}
            style={() => countyOutlineStyle}
          />
        )}

        {/* Clickable county hit layer (only in county mode) */}
        {countyGeo && viewLevel === "counties" && (
          <GeoJSONComp
            data={countyGeo as any}
            style={() => ({ ...countyOutlineStyle, weight: 8, opacity: 0, fillOpacity: 0 })}
            onEachFeature={onEachCounty as any}
          />
        )}
      </MapContainer>

      {/* Attribution chip */}
      <div className="absolute left-2 bottom-2 z-[1000] pointer-events-none">
        <div className="pointer-events-auto text-[11px] leading-tight text-zinc-300/85 bg-black/40 backdrop-blur-sm px-2 py-1 rounded">
          Basemap&nbsp;&amp;&nbsp;Labels&nbsp;©&nbsp;
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">OpenStreetMap</a>,&nbsp;
          <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">CARTO</a>
        </div>
      </div>
    </div>
  );
};

export default CrimeMap;
