"use client";

import React from "react";

type Entry = {
  county: string;
  year: number;
  price: number;
  address: string;
  date: string;
};

type Props = {
  selectedCounties: string[];
  fromYear: string;
  toYear: string;
};

export default function MostExpensiveTable({ selectedCounties, fromYear, toYear }: Props) {
  const [data, setData] = React.useState<Record<string, Entry>>({});
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string>("");

  React.useEffect(() => {
    const run = async () => {
      if (!selectedCounties || selectedCounties.length === 0) {
        setData({});
        return;
      }
      setLoading(true);
      setError("");
      try {
        const qs = new URLSearchParams({
          counties: selectedCounties.join(","),
          fromYear,
          toYear,
        });
        const res = await fetch(`/api/most-expensive?${qs.toString()}`);
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || "Failed to fetch most expensive");
        }
        const j = (await res.json()) as Record<string, Entry>;
        setData(j);
      } catch (e: any) {
        setError(e?.message || "Error fetching data");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [selectedCounties, fromYear, toYear]);

  const rows = React.useMemo(() => {
    return Object.values(data).sort((a, b) => b.price - a.price);
  }, [data]);

  return (
    <section className="mt-6 md:mt-8 rounded-xl bg-neutral-900 border border-neutral-800">
      <div className="px-4 py-3 border-b border-neutral-800 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-100">Most Expensive (by County)</h2>
      </div>

      {error && <div className="px-4 py-3 text-sm text-red-400">{error}</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-neutral-900/80">
            <tr className="text-neutral-300">
              <th className="px-4 py-2 text-left font-medium">County</th>
              <th className="px-4 py-2 text-left font-medium">Price</th>
              <th className="px-4 py-2 text-left font-medium">Year</th>
              <th className="px-4 py-2 text-left font-medium">Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-neutral-400">
                  Loading most expensive…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-neutral-500">
                  No data for the selected counties and range.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={`${r.county}-${r.year}-${r.price}`}>
                  <td className="px-4 py-2 text-neutral-100">{r.county}</td>
                  <td className="px-4 py-2 text-neutral-100">
                    €{r.price.toLocaleString("en-IE")}
                  </td>
                  <td className="px-4 py-2 text-neutral-300">{r.year}</td>
                  <td className="px-4 py-2 text-neutral-300">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        r.address + ", " + r.county + ", Ireland"
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:underline"
                    >
                      {r.address}
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
