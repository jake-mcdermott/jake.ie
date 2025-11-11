// /components/statements/parseFile.ts
import Papa from "papaparse";
import * as XLSX from "xlsx";

const norm = (s: string) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
const dateSyn   = ["date", "value date", "transaction date", "posted transactions date"];
const detailsSyn= ["details", "description", "transaction details", "narrative", "memo"];
const debitSyn  = ["debit amount", "debit", "withdrawal", "money out", "out", "dr"];
const creditSyn = ["credit amount", "credit", "lodgement", "money in", "in", "cr"];
const balanceSyn= ["balance", "running balance", "current balance"];

function rowHas(cells: string[], needles: string[]) {
  const C = cells.map(norm);
  return needles.some(n => C.includes(n));
}
function findHeaderIndex(rowsA: any[][]) {
  // Prefer rows that look like “date + (details/description) + (debit or credit)”
  for (let i = 0; i < rowsA.length; i++) {
    const cells = rowsA[i].map(String);
    const hasDate    = rowHas(cells, dateSyn);
    const hasDetails = rowHas(cells, detailsSyn);
    const hasDebit   = rowHas(cells, debitSyn);
    const hasCredit  = rowHas(cells, creditSyn);
    if (hasDate && hasDetails && (hasDebit || hasCredit)) return i;
  }
  // Fallback: first row that looks like a header with *any* two of the sets
  for (let i = 0; i < rowsA.length; i++) {
    const cells = rowsA[i].map(String);
    const hits = [
      rowHas(cells, dateSyn),
      rowHas(cells, detailsSyn),
      rowHas(cells, debitSyn),
      rowHas(cells, creditSyn),
      rowHas(cells, balanceSyn),
    ].filter(Boolean).length;
    if (hits >= 2) return i;
  }
  return -1;
}

export async function fileToRows(file: File): Promise<any[]> {
  const ext = file.name.toLowerCase().split(".").pop();

  if (ext === "csv") {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true, skipEmptyLines: true,
        complete: (res) => resolve((res.data as any[]).filter(Boolean)),
        error: reject,
      });
    });
  }

  if (ext && ["xlsx", "xls", "ods"].includes(ext)) {
    const ab = await file.arrayBuffer();
    const wb = XLSX.read(ab, { type: "array", cellDates: true });

    // pick the biggest sheet
    let best = wb.SheetNames[0], max = -1;
    for (const name of wb.SheetNames) {
      const len = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: "", raw: true }).length;
      if (len > max) { max = len; best = name; }
    }
    const ws = wb.Sheets[best];

    // raw arrays to detect the true header row
    const rowsA = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, blankrows: false, defval: "" });
    const headerIdx = findHeaderIndex(rowsA);

    if (headerIdx >= 0) {
      const header = rowsA[headerIdx].map(h => String(h).trim());
      const data = rowsA.slice(headerIdx + 1);
      const objs = data.map(arr => {
        const o: Record<string, any> = {};
        header.forEach((h, i) => { o[h] = arr[i]; });
        return o;
      });
      return objs.filter(o => Object.values(o).some(v => String(v ?? "").trim() !== ""));
    }

    // ultimate fallback
    return XLSX.utils.sheet_to_json(ws, { defval: "", raw: true }) as any[];
  }

  throw new Error("Unsupported file type. Use CSV, XLSX, or ODS.");
}
