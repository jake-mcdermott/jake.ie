"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/components/property-prices/Sidebar";
import Graph from "@/components/property-prices/Graph";
import StatsTable from "@/components/property-prices/StatsTable";
import PageHeader from "@/components/property-prices/Header";
import PageFooter from "@/components/property-prices/Footer";
import { IoChevronBack } from "react-icons/io5";
import MostExpensiveTable from "@/components/property-prices/MostExpensiveTable";
import RoutingMap from "@/components/property-prices/RoutingMap.client";
import HousingVsPopulationScatter from "@/components/property-prices/HousingVsPopulationScatter";
import ScatterSection from "./ScatterSection";

interface PriceData {
  year: string;
  price: number;
}

const DEFAULT_COUNTIES = ["Meath", "Kildare", "Leitrim"];
const MIN_YEAR = 2000;
const MAX_YEAR = 2025;

const countiesAll = [
  "Carlow","Cavan","Clare","Cork","Donegal","Dublin","Galway","Kerry","Kildare","Kilkenny",
  "Laois","Leitrim","Limerick","Longford","Louth","Mayo","Meath","Monaghan","Offaly","Roscommon",
  "Sligo","Tipperary","Waterford","Westmeath","Wexford","Wicklow",
];

const population: {year:number; value:number}[] = [
  { year: 2010, value: 4470700 },
  { year: 2011, value: 4588252 },
  { year: 2012, value: 4581269 },
  { year: 2013, value: 4593100 },
  { year: 2014, value: 4605501 },
  { year: 2015, value: 4702487 },
  { year: 2016, value: 4761865 },
  { year: 2017, value: 4792500 },
  { year: 2018, value: 4857000 },
  { year: 2019, value: 4921500 },
  { year: 2020, value: 4977400 },
  { year: 2021, value: 5011500 },
  { year: 2022, value: 5100200 },
  { year: 2023, value: 5281600 },
  { year: 2024, value: 5380300 },
];

const dwellings: {year:number; value:number}[] = [
  { year: 2010, value: 14602 },
  { year: 2011, value: 6994 },
  { year: 2012, value: 8500 },
  { year: 2013, value: 8301 },
  { year: 2014, value: 11016 },
  { year: 2015, value: 12666 },
  { year: 2016, value: 13376 },
  { year: 2017, value: 14446 },
  { year: 2018, value: 18072 },
  { year: 2019, value: 21241 },
  { year: 2020, value: 20676 },
  { year: 2021, value: 20433 },
  { year: 2022, value: 29851 },
  { year: 2023, value: 32695 },
  { year: 2024, value: 30330 },
];

const swedenPopulation: {year:number; value:number}[] = [
  { year: 2010, value: 9416000 },
  { year: 2011, value: 9415570 },
  { year: 2012, value: 9519374 },
  { year: 2013, value: 9644864 },
  { year: 2014, value: 9747355 },
  { year: 2015, value: 9799481 },
  { year: 2016, value: 9923280 },
  { year: 2017, value: 10057861 },
  { year: 2018, value: 10175214 },
  { year: 2019, value: 10278887 },
  { year: 2020, value: 10431000 },
  { year: 2021, value: 10416131 },
  { year: 2022, value: 10486941 },
  { year: 2023, value: 10551494 },
  { year: 2024, value: 10606999 },
];

const swedenDwellings: {year:number; value:number}[] = [
  { year: 2010, value: 19500 },
  { year: 2011, value: 20060 },
  { year: 2012, value: 25990 },
  { year: 2013, value: 29230 },
  { year: 2014, value: 29160 },
  { year: 2015, value: 34600 },
  { year: 2016, value: 42440 },
  { year: 2017, value: 48230 },
  { year: 2018, value: 54880 },
  { year: 2019, value: 55660 },
  { year: 2020, value: 50480 },
  { year: 2021, value: 50090 },
  { year: 2022, value: 54020 },
  { year: 2023, value: 65600 },
  { year: 2024, value: 48024 },
];

type Country = "IE" | "SE";

function clamp(n: number, lo: number, hi: number) {
  return Math.min(Math.max(n, lo), hi);
}

function parseYears(sp: URLSearchParams) {
  const from = clamp(Number(sp.get("from") ?? MIN_YEAR), MIN_YEAR, MAX_YEAR);
  const to = clamp(Number(sp.get("to") ?? MAX_YEAR), MIN_YEAR, MAX_YEAR);
  return { fromYear: String(Math.min(from, to)), toYear: String(Math.max(from, to)) };
}

function parseCounties(sp: URLSearchParams) {
  const raw = sp.get("counties");
  if (!raw) return DEFAULT_COUNTIES;
  const list = raw
    .split(",")
    .map((s) => s.trim())
    .filter((c) => countiesAll.includes(c));
  return list.length ? list : DEFAULT_COUNTIES;
}

export default function PropertyPricesClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [pricesData, setPricesData] = useState<Record<string, PriceData[]>>({});
  const [selectedCounties, setSelectedCounties] = useState<string[]>(DEFAULT_COUNTIES);
  const [isCountyDropdownOpen, setIsCountyDropdownOpen] = useState<boolean>(true);
  const [fromYear, setFromYear] = useState<string>("2000");
  const [toYear, setToYear] = useState<string>("2025");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const [showFilters, setShowFilters] = useState(false);

  const [country, setCountry] = React.useState<"IE" | "SE">("IE");

  const activePopulation =
    country === "IE" ? population : swedenPopulation;
  const activeDwellings =
    country === "IE" ? dwellings : swedenDwellings;

  const didInit = useRef(false);
  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    const sp = new URLSearchParams(searchParams?.toString());
    const urlCounties = parseCounties(sp);
    const { fromYear: fy, toYear: ty } = parseYears(sp);

    setSelectedCounties(urlCounties);
    setFromYear(fy);
    setToYear(ty);
    // optional: dropdown open from ?open=1
    const open = sp.get("open");
    if (open === "0" || open === "false") setIsCountyDropdownOpen(false);
  }, [searchParams]);

  useEffect(() => {
    if (+fromYear > +toYear) setToYear(fromYear);
  }, [fromYear]);
  useEffect(() => {
    if (+toYear < +fromYear) setFromYear(toYear);
  }, [toYear]);

  useEffect(() => {
    // avoid running before init
    if (!didInit.current) return;

    const sp = new URLSearchParams();

    if (selectedCounties.length) sp.set("counties", selectedCounties.join(","));
    if (fromYear) sp.set("from", fromYear);
    if (toYear) sp.set("to", toYear);
    // encode dropdown open state (optional)
    sp.set("open", isCountyDropdownOpen ? "1" : "0");

    // only replace if changed (prevents history spam)
    const next = `${pathname}?${sp.toString()}`;
    const current = `${pathname}?${searchParams?.toString()}`;
    if (next !== current) router.replace(next, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCounties, fromYear, toYear, isCountyDropdownOpen]);

  // Prevent background scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = showFilters ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showFilters]);

  // Keep year range valid
  useEffect(() => {
    if (+fromYear > +toYear) setToYear(fromYear);
  }, [fromYear]);
  useEffect(() => {
    if (+toYear < +fromYear) setFromYear(toYear);
  }, [toYear]);

  const nationalPrices: {year: number; value: number}[] = useMemo(() => {
    const byYear: Record<number, number[]> = {};
    Object.values(pricesData).forEach(countySeries => {
      countySeries.forEach(({ year, price }) => {
        const y = Number(year);
        if (!Number.isFinite(y)) return;
        (byYear[y] ||= []).push(price);
      });
    });
    return Object.entries(byYear)
      .map(([y, arr]) => ({
        year: Number(y),
        value: arr.reduce((a, b) => a + b, 0) / arr.length
      }))
      .sort((a, b) => a.year - b.year);
  }, [pricesData]);  

  // Fetch data
  useEffect(() => {
    if (!selectedCounties.length) return;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        setError("");
        const responses = await Promise.all(
          selectedCounties.map((county) =>
            fetch(`/api/property-prices?county=${county}&fromYear=${fromYear}&toYear=${toYear}`)
          )
        );
        const bad = responses.find((r) => !r.ok);
        if (bad) {
          const errData = await bad.json().catch(() => ({}));
          throw new Error(errData.error || "An unexpected error occurred.");
        }
        const data: Record<string, PriceData[]> = {};
        for (let i = 0; i < responses.length; i++) {
          data[selectedCounties[i]] = await responses[i].json();
        }
        setPricesData(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error fetching data.");
        console.error("Error fetching data:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [selectedCounties, fromYear, toYear]);
    
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
    <PageHeader />
    <div className="bg-neutral-950 text-neutral-100 flex flex-col lg:flex-row">
    {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 bg-neutral-900/90 backdrop-blur border-b border-neutral-800 px-4 py-3 flex items-center justify-between">
        <h1 className="text-base font-semibold text-neutral-100">Property Prices</h1>
        <button
          onClick={() => setShowFilters(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-sm font-medium text-neutral-100 hover:bg-neutral-800 active:scale-[0.99]"
        >
          Filters
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" className="text-neutral-400">
            <path d="M3 5h14l-5.5 6v4l-3 2v-6L3 5z" />
          </svg>
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[400px] bg-neutral-900 border-r border-neutral-800">
        <div className="p-6 lg:sticky lg:top-0">
          <Sidebar
            counties={countiesAll}
            selectedCounties={selectedCounties}
            setSelectedCounties={setSelectedCounties}
            isCountyDropdownOpen={isCountyDropdownOpen}
            setIsCountyDropdownOpen={setIsCountyDropdownOpen}
            fromYear={fromYear}
            setFromYear={setFromYear}
            toYear={toYear}
            setToYear={setToYear}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </aside>

      {/* Mobile Filters Drawer */}
      {showFilters && (
        <div className="lg:hidden fixed inset-0 z-40 z-[20000]">
          {/* Backdrop */}
          <button
            aria-label="Close filters"
            onClick={() => setShowFilters(false)}
            className="absolute inset-0 bg-black/60"
          />
          {/* Panel */}
          <div className="absolute inset-y-0 left-0 w-[88%] max-w-[440px] bg-neutral-900 shadow-2xl border-r border-neutral-800 animate-[slideIn_.2s_ease-out] overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b border-neutral-800">
              <h2 className="font-semibold text-neutral-100">Filters</h2>
              <button
                onClick={() => setShowFilters(false)}
                className="rounded-md p-2 hover:bg-neutral-800"
              >
                <IoChevronBack/>
              </button>
            </div>
            <div className="p-4">
              <Sidebar
                counties={countiesAll}
                selectedCounties={selectedCounties}
                setSelectedCounties={setSelectedCounties}
                isCountyDropdownOpen={isCountyDropdownOpen}
                setIsCountyDropdownOpen={setIsCountyDropdownOpen}
                fromYear={fromYear}
                setFromYear={setFromYear}
                toYear={toYear}
                setToYear={setToYear}
              />
            </div>
          </div>
          <style jsx global>{`
            @keyframes slideIn {
              from { transform: translateX(-100%); }
              to { transform: translateX(0%); }
            }
          `}</style>
        </div>
      )}  

      {/* Main Content */}
      <main
        className={`flex-1 w-full px-3 sm:px-4 md:px-6 py-4 md:py-6 overflow-x-hidden transition
          ${showFilters ? "pointer-events-none select-none blur-[1px]" : ""}`}
      >
        {/* Graph (no horizontal scroll on this) */}
        <section className="rounded-xl bg-neutral-900 border border-neutral-800 p-2 sm:p-3">
          <div className="relative w-full h-[320px] sm:h-[380px] md:h-[460px] lg:h-[540px]">
            <Graph pricesData={pricesData} selectedCounties={selectedCounties} />
          </div>
        </section>

        {/* Map (no horizontal scroll on this) */}
        <div className="mt-6 md:mt-8">
          <RoutingMap selectedCounties={selectedCounties} rkPropName="ROUTINGKEY" />
        </div>

        {/* Most expensive (no horizontal scroll here either) */}
        <div className="mt-6 md:mt-8">
          <MostExpensiveTable
            selectedCounties={selectedCounties}
            fromYear={fromYear}
            toYear={toYear}
          />
        </div>

        {/* ONLY the stats table gets horizontal scroll */}
        <div className="mt-6 md:mt-8">
          <StatsTable pricesData={pricesData} selectedCounties={selectedCounties} />
        </div>
        
        <div className="mt-6 md:mt-8 space-y-3">
          <ScatterSection
            country={country}
            setCountry={setCountry}
            iePopulation={population}
            ieDwellings={dwellings}
            sePopulation={swedenPopulation}
            seDwellings={swedenDwellings}
          />
        </div>

      </main>
    </div>
    <PageFooter />
    </div>
  );
}
