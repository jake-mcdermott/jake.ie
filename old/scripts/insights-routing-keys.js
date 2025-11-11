// insights-routing-keys-fast.js
// Node >= 18
const fs = require("fs");
const path = require("path");
const Papa = require("papaparse");

// ---- CONFIG ----
const INPUT_DIR = "/Users/jake/Downloads/property-price-register/residential-sales"; // <- change if needed
const OUTPUT_DIR = path.join(process.cwd(), "data");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "routingKeyAveragesLast3Years.json");
const EXCLUDE_NOT_FULL_MARKET_PRICE = true;

// ---- Helpers ----
const norm = (h) => String(h).replace(/\s+/g, " ").trim().toLowerCase();
const findCol = (headers, matchers) => {
  const H = headers.map((h) => [h, norm(h)]);
  for (const want of matchers) {
    const w = norm(want);
    const hit = H.find(([orig, n]) => n.includes(w));
    if (hit) return hit[0];
  }
  return null;
};

const parseEuro = (v) => {
  if (v == null) return NaN;
  // keep digits and dot only (handles € and commas)
  const s = String(v).replace(/[^\d.]/g, "");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
};

const routingKeyOf = (eir) => {
  if (!eir) return null;
  const key = String(eir).trim().toUpperCase().slice(0, 3);
  return /^[A-Z0-9]{3}$/.test(key) ? key : null;
};

// ---- Accumulators ----
// byRkYear[rk][year] = { total, count, countyCounts: { Dublin: 10, Meath: 3 } }
const byRkYear = Object.create(null);
const seenYears = new Set();

// ---- Read CSVs once ----
const files = fs.readdirSync(INPUT_DIR).filter((f) => f.toLowerCase().endsWith(".csv"));
if (!files.length) {
  console.error(`No CSV files found in ${INPUT_DIR}`);
  process.exit(1);
}

for (const file of files) {
  const csv = fs.readFileSync(path.join(INPUT_DIR, file), "utf8");
  const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });

  const headers = parsed.meta?.fields || [];
  const colDate = findCol(headers, ["date of sale", "date"]);
  const colCounty = findCol(headers, ["county"]);
  const colEircode = findCol(headers, ["eircode"]);
  const colPrice = findCol(headers, ["price"]);
  const colNfmp = findCol(headers, ["not full market price", "not full"]);

  if (!colDate || !colCounty || !colEircode || !colPrice) {
    console.warn(`Skipping ${file}: missing one of date/county/eircode/price`);
    continue;
  }

  for (const row of parsed.data) {
    const date = row[colDate];
    const county = (row[colCounty] || "").toString().trim();
    const eircode = row[colEircode];
    const price = parseEuro(row[colPrice]);
    const nfmp = colNfmp ? String(row[colNfmp] || "").trim().toLowerCase() : "";

    if (!date || !county || !eircode || !Number.isFinite(price)) continue;
    if (EXCLUDE_NOT_FULL_MARKET_PRICE && (nfmp === "yes" || nfmp === "y" || nfmp === "true")) continue;

    // dd/mm/yyyy -> year
    const parts = String(date).split("/");
    const year = parts.length === 3 ? parseInt(parts[2], 10) : NaN;
    if (!Number.isFinite(year)) continue;

    const rk = routingKeyOf(eircode);
    if (!rk) continue;

    seenYears.add(year);

    byRkYear[rk] ||= Object.create(null);
    const bucket = (byRkYear[rk][year] ||= { total: 0, count: 0, countyCounts: Object.create(null) });
    bucket.total += price;
    bucket.count += 1;
    bucket.countyCounts[county] = (bucket.countyCounts[county] || 0) + 1;
  }
}

// ---- Pick last 3 years globally ----
const last3Years = Array.from(seenYears).sort((a, b) => b - a).slice(0, 3);
if (!last3Years.length) {
  console.error("No valid years found in data.");
  process.exit(1);
}

// ---- Build final output per routing key ----
const out = Object.create(null);

for (const [rk, perYear] of Object.entries(byRkYear)) {
  let total = 0;
  let count = 0;
  const countyTally = Object.create(null);

  for (const y of last3Years) {
    const b = perYear[y];
    if (!b) continue;
    total += b.total;
    count += b.count;
    for (const [c, n] of Object.entries(b.countyCounts)) {
      countyTally[c] = (countyTally[c] || 0) + n;
    }
  }

  if (count === 0) continue;

  // county = mode over the last 3 years
  let county = "Unknown";
  let maxVotes = -1;
  for (const [c, n] of Object.entries(countyTally)) {
    if (n > maxVotes) {
      county = c;
      maxVotes = n;
    }
  }

  out[rk] = {
    county,
    avg: Math.round(total / count),
    count,
  };
}

// ---- Write file ----
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(out, null, 2));

console.log(
  `✅ Wrote ${Object.keys(out).length} routing keys to ${OUTPUT_FILE} (years used: ${last3Years.join(", ")})`
);
