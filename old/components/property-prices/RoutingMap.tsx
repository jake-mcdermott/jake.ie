// components/property-prices/RoutingMap.tsx
"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { Feature, FeatureCollection } from "geojson";
import type { Map as LeafletMap, Layer } from "leaflet";
import type { LatLngExpression } from "leaflet";

const MapContainer = dynamic(async () => (await import("react-leaflet")).MapContainer, { ssr: false });
const TileLayer    = dynamic(async () => (await import("react-leaflet")).TileLayer, { ssr: false });
const GeoJSON      = dynamic(async () => (await import("react-leaflet")).GeoJSON, { ssr: false });

type RKStats = { county: string; avg: number; count: number };
type RKIndex = Record<string, RKStats>;

type Props = {
  /** May be undefined during initial render/clear; we'll coerce it to [] */
  selectedCounties?: string[];
  rkPropName?: string;
  descriptorPropName?: string;
};

const rkPropCandidates = ["ROUTINGKEY","ROUTING_KEY","ROUTE_KEY","RK","EIRCODE","POSTCODE","POSTALCODE","POSTAL_K","POSTAL"];
const descriptorPropCandidates = ["DESCRIPTOR","Descriptor","DESC","NAME","LABEL","DISPLAYNAME","DISPLAY_NAM","ROUTING_DESC"];

const fmt = (n: number) => "€" + Math.round(n).toLocaleString("en-IE");
const normalizeCounty = (s: string | undefined) =>
  (s || "").toLowerCase().replace(/\s+/g, " ").replace(/ city| county/g, "").trim();
const COUNTY_ALIAS: Record<string, string> = {
  "dublin city": "dublin", "cork city": "cork", "galway city": "galway",
  "limerick city": "limerick", "waterford city": "waterford",
};
const canonicalCounty = (s: string | undefined) => COUNTY_ALIAS[normalizeCounty(s)] ?? normalizeCounty(s);
const titleCase = (s: string) => s.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
const extractRK = (val: unknown): string | null => {
  if (val == null) return null;
  const rk = String(val).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
  return /^[A-Z0-9]{3}$/.test(rk) ? rk : null;
};

export default function RoutingMap({ selectedCounties, rkPropName, descriptorPropName }: Props) {
  const [geo, setGeo] = React.useState<FeatureCollection | null>(null);
  const [idx, setIdx] = React.useState<RKIndex>({});
  const [rkProp, setRkProp] = React.useState<string | null>(rkPropName ?? null);
  const [descProp, setDescProp] = React.useState<string | null>(descriptorPropName ?? null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const [gjRes, idxRes] = await Promise.all([
          fetch("/data/routing_keys.geojson"),
          fetch("/data/routingKeyAveragesLast3Years.json"),
        ]);
        if (!gjRes.ok) throw new Error("Failed to load routing_keys.geojson");
        if (!idxRes.ok) throw new Error("Failed to load routingKeyAveragesLast3Years.json");

        const gj = (await gjRes.json()) as FeatureCollection;
        const index = (await idxRes.json()) as RKIndex;
        if (cancelled) return;

        const props0 = (gj.features?.[0]?.properties ?? {}) as Record<string, unknown>;
        if (!rkPropName) {
          const guessRK = rkPropCandidates.find(k => k in props0) ?? Object.keys(props0).find(k => extractRK((props0 as any)[k]));
          setRkProp(guessRK ?? null);
        } else setRkProp(rkPropName);

        if (!descriptorPropName) {
          const guessDesc = descriptorPropCandidates.find(k => k in props0) ?? null;
          setDescProp(guessDesc);
        } else setDescProp(descriptorPropName);

        setGeo(gj);
        setIdx(index);
      } catch (e: any) {
        setErr(e?.message || "Error loading map data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [rkPropName, descriptorPropName]);

  // -------- filter + list (safe coercion for selectedCounties) --------
  const filtered = React.useMemo(() => {
    const empty = {
      fc: { type: "FeatureCollection", features: [] as Feature[] } as FeatureCollection,
      list: [] as Array<{ rk: string; county: string; avg: number; count: number; desc?: string }>,
    };

    if (!geo || !idx) return empty;

    const selected = Array.isArray(selectedCounties) ? selectedCounties : [];
    const wanted = new Set(selected.map(canonicalCounty));
    if (wanted.size === 0) return empty;

    const feats: Feature[] = [];
    const list: Array<{ rk: string; county: string; avg: number; count: number; desc?: string }> = [];

    for (const f of geo.features) {
      const p = (f.properties ?? {}) as Record<string, any>;

      let rk: string | null = null;
      if (rkProp && p[rkProp] != null) rk = extractRK(p[rkProp]);
      if (!rk) {
        for (const k of rkPropCandidates) { rk = extractRK(p[k]); if (rk) break; }
        if (!rk) { for (const [, v] of Object.entries(p)) { rk = extractRK(v); if (rk) break; } }
      }
      if (!rk) continue;

      const stat = idx[rk];
      if (!stat) continue;

      const canonCounty = canonicalCounty(stat.county);
      if (!wanted.has(canonCounty)) continue;

      let desc: string | undefined;
      if (descProp && p[descProp] != null) desc = String(p[descProp]);
      else for (const k of descriptorPropCandidates) { if (p[k] != null) { desc = String(p[k]); break; } }

      feats.push({ ...f, properties: { ...p, __rk: rk, __avg: stat.avg, __cnt: stat.count, __county: canonCounty, __desc: desc } });
      list.push({ rk, county: canonCounty, avg: stat.avg, count: stat.count, desc });
    }

    list.sort((a, b) => b.avg - a.avg);
    return { fc: { type: "FeatureCollection", features: feats }, list };
  }, [geo, idx, rkProp, descProp, selectedCounties]);

  // -------- color scale --------
  const scale = React.useMemo(() => {
    const avgs = filtered.list.map(x => x.avg).filter(Number.isFinite);
    if (!avgs.length) return { colorFor: (_: number) => "#555" };
    avgs.sort((a, b) => a - b);
    const q = (p: number) => avgs[Math.min(avgs.length - 1, Math.max(0, Math.floor(p * (avgs.length - 1))))];
    const stops = [q(0.05), q(0.25), q(0.5), q(0.75), q(0.95)];
    const palette = ["#224d2a","#2e7d32","#f9a825","#ef6c00","#c62828","#8e0000"];
    const colorFor = (v: number) => {
      let i = 0; while (i < stops.length && v > stops[i]) i++;
      return palette[i];
    };
    return { colorFor };
  }, [filtered.list]);

  const mapRef = React.useRef<LeafletMap | null>(null);
  const dublin: LatLngExpression = [53.35, -6.26];

  React.useEffect(() => {
    if (!filtered.fc || !filtered.fc.features.length) return;
    const L = (globalThis as any).L;
    const map = mapRef.current;
    if (!map || !L) return;
    try {
      const layer = L.geoJSON(filtered.fc);
      const b = layer.getBounds();
      if (b.isValid()) map.fitBounds(b, { padding: [20, 20] });
    } catch {}
  }, [filtered.fc]);

  const [expanded, setExpanded] = React.useState(false);
  const MAX_ROWS = 6;

  const visibleRows = React.useMemo(
    () => (expanded ? filtered.list : filtered.list.slice(0, MAX_ROWS)),
    [expanded, filtered.list]
  );

  const remaining = Math.max(0, filtered.list.length - MAX_ROWS);

  return (
    <section className="mt-6 md:mt-8 rounded-xl border border-neutral-800 bg-neutral-900">
      <style jsx global>{`
        .leaflet-container { z-index: 0 !important; }
        .leaflet-pane,
        .leaflet-top,
        .leaflet-bottom,
        .leaflet-control,
        .leaflet-overlay-pane,
        .leaflet-popup-pane,
        .leaflet-marker-pane,
        .leaflet-shadow-pane,
        .leaflet-tile-pane,
        .leaflet-map-pane {
          z-index: 0 !important;
        }
      `}</style>
      <div className="px-4 py-3 border-b border-neutral-800 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-100">Eircode Routing Areas (2023-2025 averages)</h2>
        {loading ? <span className="text-xs text-neutral-400">Loading…</span>
          : err ? <span className="text-xs text-red-400">{err}</span>
          : <span className="text-xs text-neutral-400">{filtered.list.length} areas</span>}
      </div>

      <div className="relative w-full h-[380px] md:h-[520px]">
        {!loading && !err && (
          <MapContainer
            ref={mapRef as any}
            center={dublin}
            zoom={7}
            scrollWheelZoom
            style={{ height: "100%", width: "100%" }}
            className="rounded-b-xl"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            />
            {filtered.fc && (
              <GeoJSON
                key={filtered.list.length}
                data={filtered.fc as any}
                style={(feat?: Feature) => {
                  const p = (feat?.properties ?? {}) as any;
                  const avg = p?.__avg as number | undefined;
                  return { color: "#111", weight: 0.6, fillColor: Number.isFinite(avg) ? scale.colorFor(avg!) : "#555", fillOpacity: 0.7 };
                }}
                onEachFeature={(feature: Feature, layer: Layer) => {
                  const p = (feature.properties ?? {}) as any;
                  const rk = p.__rk as string | undefined;
                  const avg = p.__avg as number | undefined;
                  const cnt = p.__cnt as number | undefined;
                  const county = p.__county as string | undefined;
                  const desc = p.__desc as string | undefined;
                  const html = `
                    <div style="font:12px/1.3 system-ui,-apple-system,Segoe UI,Roboto;color:#000;">
                      <div style="font-weight:600;">${rk ?? "—"} — ${titleCase(county ?? "—")}</div>
                      ${desc ? `<div style="margin-top:2px;">${desc}</div>` : ""}
                      <div>Avg: ${Number.isFinite(avg) ? fmt(avg!) : "—"}</div>
                      <div>Sample Size (3y): ${cnt ?? "—"}</div>
                    </div>`;
                  (layer as any).bindPopup(html);
                  (layer as any).on("mouseover", () => (layer as any).setStyle({ weight: 1.2, fillOpacity: 0.85 }));
                  (layer as any).on("mouseout",  () => (layer as any).setStyle({ weight: 0.6, fillOpacity: 0.7 }));
                }}
              />
            )}
          </MapContainer>
        )}
      </div>

      <div className="px-4 py-3 border-t border-neutral-800">
        <div className="relative overflow-x-auto rounded border border-neutral-800">
          {/* Fade overlay when not expanded and there are more rows */}
          {!expanded && remaining > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-neutral-900 to-transparent" />
          )}

          <table className="min-w-full text-xs bg-neutral-900">
            <thead className="bg-neutral-900 sticky top-0">
              <tr className="border-b border-neutral-800">
                <th className="text-left px-2.5 py-2 font-medium text-neutral-300">RK</th>
                <th className="text-left px-2.5 py-2 font-medium text-neutral-300 hidden md:table-cell">
                  Descriptor
                </th>
                <th className="text-left px-2.5 py-2 font-medium text-neutral-300">County</th>
                <th className="text-left px-2.5 py-2 font-medium text-neutral-300">Avg (3y)</th>
                <th className="text-left px-2.5 py-2 font-medium text-neutral-300">Sample</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-neutral-500 text-sm">
                    No areas match the selected counties.
                  </td>
                </tr>
              ) : (
                visibleRows.map((r) => (
                  <tr key={r.rk} className="border-b border-neutral-800 hover:bg-neutral-800/60">
                    <td className="px-2.5 py-1.5 text-neutral-100 font-medium">{r.rk}</td>
                    <td className="px-2.5 py-1.5 text-neutral-200 truncate max-w-[280px] hidden md:table-cell">
                      {r.desc ?? "—"}
                    </td>
                    <td className="px-2.5 py-1.5 text-neutral-200">{titleCase(r.county)}</td>
                    <td className="px-2.5 py-1.5 text-neutral-100 whitespace-nowrap">{fmt(r.avg)}</td>
                    <td className="px-2.5 py-1.5 text-neutral-300 whitespace-nowrap">
                      {r.count.toLocaleString("en-IE")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* See more / less */}
        {filtered.list.length > MAX_ROWS && (
          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded((s) => !s)}
              className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-neutral-850 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-600"
            >
              {expanded ? "See less" : `See ${remaining.toLocaleString("en-IE")} more`}
              <svg
                width="12"
                height="12"
                viewBox="0 0 20 20"
                fill="currentColor"
                className={`transition-transform ${expanded ? "rotate-180" : ""}`}
              >
                <path d="M5.23 7.21a.75.75 0 011.06.02L10 10.06l3.71-2.83a.75.75 0 11.92 1.18l-4.17 3.18a.75.75 0 01-.92 0L5.21 8.41a.75.75 0 01.02-1.2z" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
