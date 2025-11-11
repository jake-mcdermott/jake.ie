/* eslint-disable no-console */
const fs = require("fs");
const path = require("path");
const Papa = require("papaparse");

// -------- CONFIG --------
const DATA_DIR = "/Users/jake/Downloads/property-price-register/residential-sales"; // where your PPR-*.csv live
const OUTPUT_DIR = path.resolve("./data"); // where JSON will be written
const EXCLUDE_NOT_FULL_MARKET_PRICE = true; // set false to include them
// ------------------------

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

function normKey(k = "") {
  return k.replace(/\s+/g, " ").trim().toLowerCase();
}

function parseEUR(value) {
  if (!value) return NaN;
  let v = String(value).replace(/[€�\s]/g, "");
  v = v.replace(/,/g, "");
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function getYear(dateStr) {
  if (!dateStr) return null;
  const s = String(dateStr).trim();
  const m = s.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (m) return Number(m[3]);
  const y = s.match(/\b(20\d{2}|19\d{2})\b/);
  return y ? Number(y[0]) : null;
}

function normalizeCounty(name = "") {
  const s = name.trim().toLowerCase();
  if (!s) return "";
  return s
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

function detectColumns(headers) {
  const keys = headers.map(normKey);

  const findKey = (preds) => {
    for (const p of preds) {
      const idx = keys.findIndex((k) => p.test(k));
      if (idx >= 0) return headers[idx];
    }
    return null;
  };

  const priceCol = findKey([/price/]); // "Price (€)" etc.
  const countyCol = findKey([/^county$/, /county/]);
  const dateCol = findKey([/date.*sale/, /^date$/]);
  const nfmCol = findKey([/not.*full.*market.*price/]);
  const addressCol = findKey([/^address$/, /address/]);

  return { priceCol, countyCol, dateCol, nfmCol, addressCol };
}

(async function main() {
  try {
    const files = fs
      .readdirSync(DATA_DIR)
      .filter((f) => /^PPR-.*\.csv$/i.test(f))
      .sort();

    if (!files.length) {
      console.error("No PPR-*.csv files found in:", DATA_DIR);
      process.exit(1);
    }

    console.log("Found", files.length, "CSV files");

    // Accumulators
    // For averages per county per year
    const sums = {}; // { [year]: { [county]: { total, count } } }
    // For most expensive per county per year
    const mostExpensiveByCountyByYear = {}; // { [year]: { [county]: { price, address, date, year, county } } }

    for (const file of files) {
      const full = path.join(DATA_DIR, file);
      const csvData = fs.readFileSync(full, "utf-8");

      const parsed = Papa.parse(csvData, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (h) => h, // keep raw headers
      });

      const headers = parsed.meta.fields || [];
      if (!headers.length) {
        console.warn(`Skipping ${file}: no headers detected.`);
        continue;
      }

      const { priceCol, countyCol, dateCol, nfmCol, addressCol } = detectColumns(headers);
      if (!priceCol || !countyCol || !dateCol) {
        console.warn(`Skipping ${file}: missing required columns.`, { priceCol, countyCol, dateCol });
        continue;
      }

      console.log(`Processing ${file} with columns:`, { priceCol, countyCol, dateCol, nfmCol });

      for (const row of parsed.data) {
        // Optionally drop Not Full Market Price rows
        if (EXCLUDE_NOT_FULL_MARKET_PRICE && nfmCol) {
          const nfm = String(row[nfmCol] ?? "").trim().toLowerCase();
          if (nfm === "yes" || nfm === "y" || nfm === "true") continue;
        }

        const priceNum = parseEUR(row[priceCol]);
        if (!Number.isFinite(priceNum) || priceNum <= 0) continue;

        const county = normalizeCounty(row[countyCol] || "");
        if (!county) continue;

        const date = (row[dateCol] || "").toString().trim();
        const year = getYear(date);
        if (!year) continue;

        const address = (row[addressCol] || "").toString().trim();

        // ---- averages per county per year ----
        if (!sums[year]) sums[year] = {};
        if (!sums[year][county]) sums[year][county] = { total: 0, count: 0 };
        sums[year][county].total += priceNum;
        sums[year][county].count += 1;

        // ---- most expensive per county per year ----
        if (!mostExpensiveByCountyByYear[year]) mostExpensiveByCountyByYear[year] = {};
        const current = mostExpensiveByCountyByYear[year][county];
        if (!current || priceNum > current.price) {
          mostExpensiveByCountyByYear[year][county] = {
            county,
            year,
            price: Math.round(priceNum),
            address,
            date,
          };
        }
      }
    }

    // Build averagePricesPerCountyPerYear.json
    const averagePricesPerCountyPerYear = {};
    for (const year of Object.keys(sums).sort()) {
      averagePricesPerCountyPerYear[year] = {};
      for (const [county, { total, count }] of Object.entries(sums[year])) {
        averagePricesPerCountyPerYear[year][county] = Math.round(total / count);
      }
    }

    // Write outputs
    const avgOut = path.join(OUTPUT_DIR, "averagePricesPerCountyPerYear.json");
    fs.writeFileSync(avgOut, JSON.stringify(averagePricesPerCountyPerYear, null, 2));
    console.log("✅ Wrote", avgOut);

    const expensiveOut = path.join(OUTPUT_DIR, "mostExpensiveByCountyByYear.json");
    fs.writeFileSync(expensiveOut, JSON.stringify(mostExpensiveByCountyByYear, null, 2));
    console.log("✅ Wrote", expensiveOut);

    const insightsOut = path.join(OUTPUT_DIR, "propertyInsights.json");
    fs.writeFileSync(
      insightsOut,
      JSON.stringify({ generatedAt: new Date().toISOString() }, null, 2)
    );
    console.log("✅ Wrote", insightsOut);

    console.log("Done.");
  } catch (err) {
    console.error("Error processing files:", err);
    process.exit(1);
  }
})();
