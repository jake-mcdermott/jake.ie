import React, { useMemo } from "react";

interface PriceData { year: string; price: number; }
interface Props {
  pricesData: Record<string, PriceData[]>;
  selectedCounties: string[];
}

function fmtEuroK(n: number) {
  if (!Number.isFinite(n)) return "—";
  if (n >= 1000) return `€${(n / 1000).toFixed(0)}k`;
  return `€${n.toLocaleString("en-IE")}`;
}

function fmtPct(n: number) {
  if (!Number.isFinite(n)) return "";
  const sign = n > 0 ? "+" : "";
  const abs = Math.abs(n) < 0.1 ? n.toFixed(2) : n.toFixed(1); // tiny moves show 2dp
  return `${sign}${abs}%`;
}

const StatsTable: React.FC<Props> = ({ pricesData, selectedCounties }) => {
  const years = useMemo(() => {
    const any = selectedCounties.find((c) => pricesData[c]?.length);
    const ys = any ? pricesData[any].map((d) => d.year) : [];
    return ys.sort((a, b) => Number(a) - Number(b));
  }, [pricesData, selectedCounties]);

  const rows = useMemo(() => {
    return years.map((year) => {
      const valuesForYear: Record<string, number | undefined> = {};
      for (const county of selectedCounties) {
        valuesForYear[county] = pricesData[county]?.find((d) => d.year === year)?.price;
      }
      return { year, valuesForYear };
    });
  }, [years, pricesData, selectedCounties]);

  if (!years.length || !selectedCounties.length) {
    return (
      <div className="text-sm text-neutral-400 mt-6">
        Select at least one county to see yearly averages.
      </div>
    );
  }

  return (
    <div className="mt-6 md:mt-8">
      <div className="overflow-x-auto rounded-xl border border-neutral-800">
        <table className="min-w-full text-sm bg-neutral-900">
          <thead>
            <tr className="border-b border-neutral-800">
              <th
                colSpan={selectedCounties.length + 1}
                className="px-3 py-2 text-left text-sm font-semibold text-neutral-100"
              >
                Yearly Averages (by County) — incl. YoY %
              </th>
            </tr>
            <tr className="border-b border-neutral-800 text-neutral-300">
              <th className="text-left px-3 py-2">Year</th>
              {selectedCounties.map((c) => (
                <th key={c} className="text-left px-3 py-2 whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ year, valuesForYear }, rowIdx) => {
              // previous year string for YoY comparison
              const prevYear = String(Number(year) - 1);

              return (
                <tr key={year} className="border-b border-neutral-800 hover:bg-neutral-800/60">
                  <td className="px-3 py-2 text-neutral-200 font-medium sticky left-0 bg-neutral-900 z-[1]">{year}</td>

                  {selectedCounties.map((c) => {
                    const curr = valuesForYear[c];
                    const prev = pricesData[c]?.find((d) => d.year === prevYear)?.price;

                    let pct: number | undefined = undefined;
                    if (
                      Number.isFinite(curr as number) &&
                      Number.isFinite(prev as number) &&
                      (prev as number) > 0
                    ) {
                      pct = (((curr as number) - (prev as number)) / (prev as number)) * 100;
                    }

                    const colorClass =
                    pct == null
                      ? "text-neutral-400"
                      : pct > 0
                      ? pct >= 10
                        ? "text-emerald-600 font-semibold" // very large increase
                        : pct >= 5
                        ? "text-emerald-300 font-medium" // medium increase
                        : "text-emerald-200" // small increase
                      : pct <= -15
                      ? "text-red-400 font-semibold" // very large decrease
                      : pct <= -5
                      ? "text-red-300 font-medium" // medium decrease
                      : "text-red-200"; // small decrease
                  
                    return (
                      <td key={c} className="px-3 py-2 text-neutral-100">
                        <div className="flex items-baseline gap-2">
                          <span>{fmtEuroK(curr ?? NaN)}</span>
                          <span className={`text-xs font-medium ${colorClass}`}>
                            {pct == null ? "" : fmtPct(pct)}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StatsTable;
