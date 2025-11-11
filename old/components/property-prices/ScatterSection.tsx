// Inside your page component render (e.g., PropertyPricesClient)
import HousingVsPopulationScatter from "@/components/property-prices/HousingVsPopulationScatter";
import React from "react";

type Country = "IE" | "SE";

export default function ScatterSection({
  country,
  setCountry,
  iePopulation,
  ieDwellings,
  sePopulation,
  seDwellings,
}: {
  country: Country;
  setCountry: (c: Country) => void;
  iePopulation: { year: number; value: number }[];
  ieDwellings: { year: number; value: number }[];
  sePopulation: { year: number; value: number }[];
  seDwellings: { year: number; value: number }[];
}) {
  const activePopulation = country === "IE" ? iePopulation : sePopulation;
  const activeDwellings  = country === "IE" ? ieDwellings  : seDwellings;

  return (
    <section className="mt-6 md:mt-8">
      <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-4 space-y-3">
        {/* Header + switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base md:text-lg font-semibold text-neutral-100">
            Are we building enough?
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-sm text-neutral-400">Country data:</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value as Country)}
              className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm"
            >
              <option value="IE">Ireland</option>
              <option value="SE">Sweden</option>
            </select>
          </div>
        </div>

        {/* Explainer */}
        <p className="text-sm text-white/70">
            Year-on-year change: X-axis is new dwellings (%), Y-axis is population (%).
            Points are years; colours run from blue (earlier) to green (later).
            A stronger upward slope suggests housing is keeping pace with population growth.
            In this comparison, Sweden's trendline sits steeper and closer to a balanced ratio,
            indicating it has generally been building new homes at a rate that better matches
            population growth compared to Ireland.
        </p>

        {/* Chart (bare component) */}
        <div className="relative w-full">
          <HousingVsPopulationScatter
            population={activePopulation}
            dwellings={activeDwellings}
            minYear={2010}
            maxYear={2024}
          />
        </div>
      </div>
    </section>
  );
}
