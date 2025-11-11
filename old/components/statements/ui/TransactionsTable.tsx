// /components/bank-visualiser/TransactionsTable.tsx
"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Transaction } from "../types";
import { categorise } from "../utils/parse";

type SortKey = "date" | "description" | "debit" | "credit" | "balance" | "category";
type SortDir = "asc" | "desc";
type TypeFilter = "all" | "income" | "outgo";

function fmtEuro(n?: number) {
  if (!n) return "";
  return "€" + n.toLocaleString("en-IE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function txKey(t: Transaction) {
  // stable-ish composite key
  const d = t.date instanceof Date ? t.date.toISOString().slice(0, 10) : String(t.date);
  return `${d}|${t.description}|${Math.round(t.debit||0)}|${Math.round(t.credit||0)}|${Math.round(t.balance||0)}`;
}

type Overrides = Record<string, string>; // txKey -> category
type Notes = Record<string, string>;     // txKey -> note

export default function TransactionsTable({ rows }: { rows: Transaction[] }) {
  // --- UI state ---
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [minAmt, setMinAmt] = useState<string>(""); // as text inputs
  const [maxAmt, setMaxAmt] = useState<string>("");

  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  // --- local persistence for category overrides + notes ---
  const [catOverrides, setCatOverrides] = useState<Overrides>({});
  const [notes, setNotes] = useState<Notes>({});

  // --- Toolbar options ---
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [lastExportFmt, setLastExportFmt] = useState<"csv"|"json">("csv");
  const [lastExportSel, setLastExportSel] = useState(false);

  // click-outside & Esc to close export menu
  const exportRef = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!exportRef.current) return;
      if (!exportRef.current.contains(e.target as Node)) setExportOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setExportOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    try {
      setCatOverrides(JSON.parse(localStorage.getItem("aib:catOverrides") || "{}"));
      setNotes(JSON.parse(localStorage.getItem("aib:notes") || "{}"));
    } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem("aib:catOverrides", JSON.stringify(catOverrides));
  }, [catOverrides]);
  useEffect(() => {
    localStorage.setItem("aib:notes", JSON.stringify(notes));
  }, [notes]);

  // --- derive categories available (from data + overrides) ---
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    for (const t of rows) {
      const def = t.debit > 0 ? categorise(t.description) : (t.credit > 0 ? "Income" : "Other");
      const key = txKey(t);
      set.add(catOverrides[key] ?? def ?? "Uncategorised");
    }
    return Array.from(set).sort();
  }, [rows, catOverrides]);

  // --- decorate rows with displayCategory and key ---
  const decorated = useMemo(() => {
    return rows.map((t) => {
      const key = txKey(t);
      const defaultCat = t.debit > 0 ? categorise(t.description) : (t.credit > 0 ? "Income" : "Other");
      const displayCategory = catOverrides[key] ?? defaultCat ?? "Uncategorised";
      return { ...t, _key: key, displayCategory };
    });
  }, [rows, catOverrides]);

  // --- filtering ---
  const filtered = useMemo(() => {
    const min = minAmt ? Number(minAmt) : undefined;
    const max = maxAmt ? Number(maxAmt) : undefined;

    return decorated.filter((t) => {

      if (typeFilter === "income" && !(t.credit > 0)) return false;
      if (typeFilter === "outgo" && !(t.debit > 0)) return false;

      if (categoryFilter && t.displayCategory !== categoryFilter) return false;

      const amt = t.debit > 0 ? t.debit : t.credit > 0 ? t.credit : 0;
      if (min !== undefined && amt < min) return false;
      if (max !== undefined && amt > max) return false;

      return true;
    });
  }, [decorated, typeFilter, categoryFilter, minAmt, maxAmt]);

  // --- sorting ---
  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let va: any; let vb: any;
      switch (sortBy) {
        case "date": va = +a.date; vb = +b.date; break;
        case "description": va = a.description.toLowerCase(); vb = b.description.toLowerCase(); break;
        case "debit": va = a.debit || 0; vb = b.debit || 0; break;
        case "credit": va = a.credit || 0; vb = b.credit || 0; break;
        case "balance": va = a.balance || 0; vb = b.balance || 0; break;
        case "category": va = a.displayCategory.toLowerCase(); vb = b.displayCategory.toLowerCase(); break;
      }
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortBy, sortDir]);

  function handleExport(fmt: "csv" | "json", selectedOnly: boolean) {
    if (fmt === "csv") exportCSV(selectedOnly);
    else exportJSON(selectedOnly);
    setLastExportFmt(fmt);
    setLastExportSel(selectedOnly);
    setExportOpen(false);
  }
  
  function quickExport() {
    handleExport(lastExportFmt, lastExportSel);
  }
  
  function MenuItem({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
    return (
      <button
        role="menuitem"
        onClick={onClick}
        className="w-full text-left px-3 py-2 text-sm rounded hover:bg-neutral-800 text-neutral-200 cursor-pointer"
      >
        {children}
      </button>
    );
  }  

  // --- totals for footer ---
  const totals = useMemo(() => {
    let debit = 0, credit = 0;
    for (const t of sorted) {
      debit += t.debit || 0;
      credit += t.credit || 0;
    }
    return { debit, credit, net: credit - debit };
  }, [sorted]);

  function toggleSort(col: SortKey) {
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir(col === "description" || col === "category" ? "asc" : "desc");
    }
  }

  function setCategory(key: string, cat: string) {
    setCatOverrides((prev) => ({ ...prev, [key]: cat }));
  }

  function getExportSet(selectionOnly = false) {
    return selectionOnly ? sorted.filter((t) => selected[t._key]) : sorted;
  }
  
  function downloadFile(filename: string, mime: string, data: string | BlobPart) {
    const blob = new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  
  function makeFilename(base: string, ext: string, selectionOnly: boolean) {
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    return `${base}${selectionOnly ? "-selected" : "-filtered"}-${ts}.${ext}`;
  }  

  function exportCSV(selectionOnly = false) {
    const set = getExportSet(selectionOnly);
    const header = ["Date","Description","Debit","Credit","Balance","Category","Note"];
    const rowsCsv = set.map((t) => [
      (t.date as Date).toISOString().slice(0,10), // stable YYYY-MM-DD
      t.description.replace(/"/g,'""'),
      t.debit ? t.debit.toFixed(2) : "",
      t.credit ? t.credit.toFixed(2) : "",
      t.balance?.toFixed(2) ?? "",
      t.displayCategory.replace(/"/g,'""'),
      (notes[t._key] || "").replace(/"/g,'""'),
    ]);
    const csv = [header, ...rowsCsv].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    downloadFile(makeFilename("transactions", "csv", selectionOnly), "text/csv;charset=utf-8;", csv);
  }

  function exportJSON(selectionOnly = false) {
    const set = getExportSet(selectionOnly);
    const json = set.map((t) => ({
      date: (t.date instanceof Date ? t.date : new Date(t.date as any)).toISOString(),
      description: t.description,
      debit: t.debit || 0,
      credit: t.credit || 0,
      balance: t.balance ?? null,
      category: t.displayCategory,
      note: notes[t._key] || "",
      meta: {
        account: (t as any).account ?? null,
        currency: (t as any).currency ?? null,
        transfer: (t as any).transfer || false,
        refund: (t as any).refund || false,
        key: t._key, // helpful for round-tripping
      },
    }));
    downloadFile(
      makeFilename("transactions", "json", selectionOnly),
      "application/json;charset=utf-8;",
      JSON.stringify(json, null, 2)
    );
  }

  const allSelected = useMemo(() => {
    if (!sorted.length) return false;
    return sorted.every((t) => selected[t._key]);
  }, [sorted, selected]);

  function toggleSelectAll() {
    setSelected((prev) => {
      const next: Record<string, boolean> = { ...prev };
      const target = !allSelected;
      for (const t of sorted) next[t._key] = target;
      return next;
    });
  }

  function bulkSetCategory(cat: string) {
    setCatOverrides((prev) => {
      const next = { ...prev };
      for (const t of sorted) {
        if (selected[t._key]) next[t._key] = cat;
      }
      return next;
    });
  }

  return (
    <div className="lg:col-span-2">
      {/* Toolbar */}
{/* Toolbar */}
<div className="mb-2 rounded-lg border border-neutral-800 bg-neutral-900/60 p-2">
  <div className="flex flex-wrap items-center gap-2">
    {/* Segmented: All / Income / Outgo */}
    <div className="inline-flex rounded-full border border-neutral-800 bg-neutral-950 p-0.5">
      {(["all","income","outgo"] as TypeFilter[]).map((t) => (
        <button
          key={t}
          onClick={() => setTypeFilter(t)}
          className={`px-3 py-1.5 text-sm rounded-full transition
            ${typeFilter===t ? "bg-neutral-200 text-black shadow" : "text-neutral-300 hover:bg-neutral-800"}`}
        >
          {t === "all" ? "All" : t === "income" ? "Income" : "Outgo"}
        </button>
      ))}
    </div>

    {/* Category (hidden on mobile, shown in Filters panel below) */}
    <select
      className="hidden sm:block max-w-[180px] bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm text-neutral-200"
      value={categoryFilter}
      onChange={(e) => setCategoryFilter(e.target.value)}
      title="Filter by category"
    >
      <option value="">All categories</option>
      {allCategories.map((c) => (
        <option key={c} value={c}>{c}</option>
      ))}
    </select>

    {/* Filters toggle (wraps on small screens) */}
    <button
      onClick={() => setFiltersOpen((v) => !v)}
      className="px-3 py-1.5 text-sm rounded border border-neutral-800 text-neutral-300 hover:bg-neutral-800"
    >
      Filters <span className="ml-1 text-xs">{filtersOpen ? "▴" : "▾"}</span>
    </button>

    {/* Export (collapses nicely; sits on its own line if needed) */}
    <div className="ml-auto relative w-full sm:w-auto" ref={exportRef}>
      <div className="inline-flex w-full sm:w-auto overflow-hidden rounded-lg border border-neutral-800">
        <button
          onClick={quickExport}
          className="flex-1 px-3 py-1.5 text-sm bg-neutral-200 text-black"
          title={`Export ${lastExportFmt.toUpperCase()} (${lastExportSel ? "Selected" : "Filtered"})`}
        >
          Export
        </button>
        <button
          onClick={() => setExportOpen((o) => !o)}
          className="px-2 py-1.5 text-sm bg-neutral-900 text-neutral-200 hover:bg-neutral-800"
          aria-haspopup="menu"
          aria-expanded={exportOpen}
          title="Choose format & scope"
        >
          ▾
        </button>
      </div>

      {exportOpen && (
        <div role="menu" className="absolute right-0 mt-1 w-56 rounded-md border border-neutral-800 bg-neutral-900 shadow-xl z-20 p-1">
          <div className="px-2 pt-1 pb-1 text-[11px] uppercase tracking-wide text-neutral-400">CSV</div>
          <MenuItem onClick={()=>handleExport("csv", false)}>Filtered</MenuItem>
          <MenuItem onClick={()=>handleExport("csv", true)}>Selected</MenuItem>

          <div className="px-2 pt-2 pb-1 text-[11px] uppercase tracking-wide text-neutral-400">JSON</div>
          <MenuItem onClick={()=>handleExport("json", false)}>Filtered</MenuItem>
          <MenuItem onClick={()=>handleExport("json", true)}>Selected</MenuItem>
        </div>
      )}
    </div>
  </div>

  {/* Advanced filters (now includes Category for mobile) */}
  {filtersOpen && (
    <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
      {/* Category shows here on mobile */}
      <label className="text-xs text-neutral-400 flex items-center gap-2 sm:hidden">
        Category
        <select
          className="w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm text-neutral-200"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All categories</option>
          {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>

      <label className="text-xs text-neutral-400 flex items-center gap-2">
        Min €
        <input
          inputMode="decimal"
          className="w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm text-neutral-200"
          value={minAmt}
          onChange={(e)=>setMinAmt(e.target.value.replace(/[^\d.]/g,""))}
          placeholder="0"
        />
      </label>

      <label className="text-xs text-neutral-400 flex items-center gap-2">
        Max €
        <input
          inputMode="decimal"
          className="w-full bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm text-neutral-200"
          value={maxAmt}
          onChange={(e)=>setMaxAmt(e.target.value.replace(/[^\d.]/g,""))}
          placeholder="∞"
        />
      </label>

      <div className="flex items-end">
        <button
          onClick={() => { setCategoryFilter(""); setMinAmt(""); setMaxAmt(""); }}
          className="w-full px-3 py-1.5 text-sm rounded border border-neutral-800 text-neutral-300 hover:bg-neutral-800"
        >
          Reset filters
        </button>
      </div>
    </div>
  )}
</div>

      {/* Table */}
      <div className="overflow-auto rounded border border-neutral-800">
        <table className="w-full text-sm text-white border-collapse min-w-[880px]">
          <thead className="sticky top-0 bg-neutral-800/95 backdrop-blur z-10">
            <tr>
              <th className="p-2 w-8">
                <input type="checkbox" className="accent-neutral-200 cursor-pointer" checked={allSelected} onChange={toggleSelectAll}/>
              </th>
              <Th label="Date" onClick={()=>toggleSort("date")} active={sortBy==="date"} dir={sortDir}/>
              <Th label="Description" onClick={()=>toggleSort("description")} active={sortBy==="description"} dir={sortDir}/>
              <Th label="Debit" align="right" onClick={()=>toggleSort("debit")} active={sortBy==="debit"} dir={sortDir}/>
              <Th label="Credit" align="right" onClick={()=>toggleSort("credit")} active={sortBy==="credit"} dir={sortDir}/>
              <Th label="Balance" align="right" onClick={()=>toggleSort("balance")} active={sortBy==="balance"} dir={sortDir}/>
              <Th label="Category" align="right" onClick={()=>toggleSort("category")} active={sortBy==="category"} dir={sortDir}/>
              <th className="p-2 text-right w-10"></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((t) => {
              const isOut = t.debit > 0;
              const isIn = t.credit > 0;
              const ky = t._key as string;
              const isExpanded = !!expanded[ky];
              const isSelected = !!selected[ky];

              return (
                <React.Fragment key={ky}>
                  <tr className="border-b border-neutral-800 hover:bg-neutral-800/40">
                    <td className="p-2 text-center">
                      <input type="checkbox" className="accent-neutral-200 cursor-pointer"
                        checked={isSelected} onChange={()=>setSelected(s=>({ ...s, [ky]: !isSelected }))}/>
                    </td>
                    <td className="p-2 whitespace-nowrap">{(t.date as Date).toLocaleDateString("en-IE")}</td>
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <span className="truncate" title={t.description}>{t.description}</span>
                        {(t as any).transfer && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-neutral-700 text-neutral-200">Transfer</span>}
                        {(t as any).refund && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-600/20 text-emerald-300 border border-emerald-600/40">Refund</span>}
                      </div>
                    </td>
                    <td className={`p-2 text-right tabular-nums ${isOut ? "text-rose-400" : "text-neutral-400/50"}`}>
                      {isOut ? "-" + fmtEuro(t.debit) : ""}
                    </td>
                    <td className={`p-2 text-right tabular-nums ${isIn ? "text-emerald-400" : "text-neutral-400/50"}`}>
                      {isIn ? fmtEuro(t.credit) : ""}
                    </td>
                    <td className="p-2 text-right tabular-nums">{fmtEuro(t.balance)}</td>
                    <td className="p-2 text-right">
                      <CategoryPill
                        value={t.displayCategory}
                        all={allCategories}
                        onChange={(c)=>setCategory(ky, c)}
                      />
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>

          {/* Sticky footer with totals */}
          <tfoot className="sticky bottom-0 bg-neutral-900/95 backdrop-blur">
            <tr className="border-t border-neutral-800">
              <td colSpan={3} className="p-2 text-neutral-300 text-sm">Filtered totals</td>
              <td className="p-2 text-right text-rose-300 tabular-nums">-{fmtEuro(totals.debit)}</td>
              <td className="p-2 text-right text-emerald-300 tabular-nums">{fmtEuro(totals.credit)}</td>
              <td className="p-2 text-right tabular-nums" colSpan={2}>
                Net: <span className={totals.net>=0 ? "text-emerald-300" : "text-rose-300"}>{fmtEuro(Math.abs(totals.net))}{totals.net<0 ? " out" : " in"}</span>
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function Th({
  label, onClick, active, dir, align = "left"
}: { label: string; onClick: () => void; active?: boolean; dir?: SortDir; align?: "left"|"right" }) {
  return (
    <th
      className={`p-2 ${align === "right" ? "text-right" : "text-left"} select-none cursor-pointer`}
      onClick={onClick}
      title="Sort"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <span className={`text-xs ${active ? "opacity-100" : "opacity-30"}`}>
          {dir === "asc" ? "▲" : "▼"}
        </span>
      </span>
    </th>
  );
}

function CategoryPill({
  value, all, onChange
}: { value: string; all: string[]; onChange: (v: string)=>void }) {
  const [editing, setEditing] = useState(false);
  return editing ? (
    <div className="flex justify-end">
      <select
        autoFocus
        onBlur={()=>setEditing(false)}
        className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm"
        value={value}
        onChange={(e)=>onChange(e.target.value)}
      >
        {[...new Set([value, ...all, "Uncategorised"])]
          .filter(Boolean)
          .map(c => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
  ) : (
    <button
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-neutral-800 text-neutral-200 hover:bg-neutral-700"
      onClick={()=>setEditing(true)}
      title="Click to edit category"
    >
      {value}
    </button>
  );
}
