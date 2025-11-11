import React, { useMemo, useState, useEffect } from "react";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";

interface SidebarProps {
  counties: string[];
  selectedCounties: string[];
  setSelectedCounties: React.Dispatch<React.SetStateAction<string[]>>;
  isCountyDropdownOpen: boolean;
  setIsCountyDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fromYear: string;
  toYear: string;
  setFromYear: React.Dispatch<React.SetStateAction<string>>;
  setToYear: React.Dispatch<React.SetStateAction<string>>;
  isLoading?: boolean;
  error?: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  counties,
  selectedCounties,
  setSelectedCounties,
  isCountyDropdownOpen,
  setIsCountyDropdownOpen,
  fromYear,
  toYear,
  setFromYear,
  setToYear,
  isLoading,
  error
}) => {
  const MIN_YEAR = 2010;
  const MAX_YEAR = 2025;
  const yearOptions = useMemo(
    () => Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => String(MIN_YEAR + i)),
    []
  );

  const filteredFromYearOptions = yearOptions.filter((y) => +y < +toYear);
  const filteredToYearOptions = yearOptions.filter((y) => +y > +fromYear);

  const nextYear = (y: string) => yearOptions.find((yr) => +yr > +y);
  const prevYear = (y: string) => [...yearOptions].reverse().find((yr) => +yr < +y);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (+fromYear >= +toYear) {
      const nt = nextYear(fromYear);
      if (nt) setToYear(nt);
      else {
        const pf = prevYear(toYear);
        if (pf) setFromYear(pf);
      }
    }
  }, [fromYear, toYear, setFromYear, setToYear]);

  const [countyQuery, setCountyQuery] = useState("");
  const visibleCounties = useMemo(() => {
    const q = countyQuery.trim().toLowerCase();
    return q ? counties.filter((c) => c.toLowerCase().includes(q)) : counties;
  }, [countyQuery, counties]);

  const toggleCounty = (c: string) =>
    setSelectedCounties((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );

  const selectAllVisible = () =>
    setSelectedCounties((prev) => Array.from(new Set([...prev, ...visibleCounties])));

  const clearAll = () =>
    setSelectedCounties((prev) => prev.filter((c) => !visibleCounties.includes(c)));

  return (
    <div className="text-neutral-100 bg-transparent p-0">
      <div className="rounded bg-neutral-900 overflow-hidden flex flex-col min-h-[520px]" aria-busy={!!isLoading}>
        {/* Title row */}
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-neutral-100">Filters</h2>
            <p className="text-xs text-neutral-400">
              {selectedCounties.length > 0
                ? `${selectedCounties.length} selected`
                : "No counties selected"}
            </p>
          </div>
        </div>

        {/* Year range */}
        <div className="px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {/* From */}
            <div className="space-y-1.5">
              <label htmlFor="fromYear" className="text-xs font-medium text-neutral-300">From</label>
              <select
                id="fromYear"
                value={fromYear}
                onChange={(e) => {
                  const y = e.target.value;
                  if (+y >= +toYear) {
                    const nt = nextYear(y);
                    if (nt) {
                      setFromYear(y);
                      setToYear(nt);
                    } else {
                      const pf = prevYear(toYear);
                      if (pf) setFromYear(pf);
                    }
                  } else {
                    setFromYear(y);
                  }
                }}
                className="w-full h-10 rounded border border-neutral-700 bg-neutral-800 pr-9 pl-3 text-sm text-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-500"
              >
                {filteredFromYearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            {/* To */}
            <div className="space-y-1.5">
              <label htmlFor="toYear" className="text-xs font-medium text-neutral-300">To</label>
              <select
                id="toYear"
                value={toYear}
                onChange={(e) => {
                  const y = e.target.value;
                  if (+y <= +fromYear) {
                    const pf = prevYear(y);
                    if (pf) {
                      setFromYear(pf);
                      setToYear(y);
                    } else {
                      const nt = nextYear(fromYear);
                      if (nt) setToYear(nt);
                    }
                  } else {
                    setToYear(y);
                  }
                }}
                className="w-full h-10 rounded border border-neutral-700 bg-neutral-800 pr-9 pl-3 text-sm text-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-500"
              >
                {filteredToYearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Counties header */}
        <button
          type="button"
          onClick={() => setIsCountyDropdownOpen(!isCountyDropdownOpen)}
          aria-expanded={isCountyDropdownOpen}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-neutral-800"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-neutral-100">Counties</span>
            {selectedCounties.length > 0 && (
              <span className="text-xs text-neutral-400">({selectedCounties.length})</span>
            )}
          </div>
          {isCountyDropdownOpen ? (
            <IoChevronUp className="text-neutral-500" />
          ) : (
            <IoChevronDown className="text-neutral-500" />
          )}
        </button>

        {isCountyDropdownOpen && (
          <>
            <div className="px-4 pb-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={countyQuery}
                  onChange={(e) => setCountyQuery(e.target.value)}
                  placeholder="Search counties…"
                  className="flex-1 h-10 rounded border border-neutral-700 bg-neutral-800 pl-3 pr-3 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-500"
                />
                <button
                  type="button"
                  onClick={selectAllVisible}
                  className="text-xs px-2.5 h-8 rounded-md border border-neutral-700 hover:bg-neutral-800"
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs px-2.5 h-8 rounded-md border border-neutral-700 hover:bg-neutral-800"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* List */}
            <div className="px-2 pb-4">
              <div className="max-h-72 overflow-y-auto rounded border border-neutral-800">
                <ul className="divide-y divide-neutral-800">
                  {visibleCounties.map((county) => {
                    const checked = selectedCounties.includes(county);
                    return (
                      <li key={county}>
                        <label className="flex items-center gap-3 px-3 h-11 cursor-pointer hover:bg-neutral-800">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCounty(county)}
                            className="accent-purple-700/30 h-4 w-4 rounded border-neutral-600 text-neutral-100 focus:ring-neutral-500"
                          />
                          <span className="text-sm text-neutral-100">{county}</span>
                        </label>
                      </li>
                    );
                  })}
                  {visibleCounties.length === 0 && (
                    <li className="px-3 py-6 text-center text-sm text-neutral-500">No matches</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Chips */}
            {selectedCounties.length > 0 && (
              <div className="px-4 pb-4">
                <div className="flex flex-wrap gap-2">
                  {selectedCounties.slice(0, 12).map((c) => (
                    <button
                      key={c}
                      onClick={() => toggleCounty(c)}
                      className="group inline-flex items-center gap-1 rounded-full border border-neutral-700 px-3 h-8 text-xs text-neutral-300 hover:bg-neutral-800"
                    >
                      {c}
                      <span className="text-neutral-500 group-hover:text-neutral-300">✕</span>
                    </button>
                  ))}
                  {selectedCounties.length > 12 && (
                    <span className="text-xs text-neutral-500 self-center">
                      +{selectedCounties.length - 12} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Status bar */}
        <div className="mt-auto border-t border-neutral-800 px-4 py-3" aria-live="polite">
          {error ? (
            <div className="text-sm text-red-400 truncate">Error: {error}</div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              {isLoading ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.2l-3.5-3.6-1.4 1.4L9 19 20 8l-1.4-1.4z" />
                </svg>
              )}
              {isLoading ? "Loading latest prices…" : "Ready"}
            </div>
          )}
        </div>
        <button
          onClick={() => {
            const url = window.location.href;
            navigator.clipboard.writeText(url).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500); // hide after 1.5s
            }).catch((err) => {
              console.error("Failed to copy: ", err);
            });
          }}
          className="w-full mt-2 inline-flex items-center justify-center rounded-md border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm font-medium text-neutral-200 hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-500 cursor-pointer relative"
        >
          {copied ? "Copied!" : "Copy Link"}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
