// scripts/fetch-scb-sweden.mjs
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve("data/sweden");
await mkdir(outDir, { recursive: true });

async function fetchSCB(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`SCB request failed ${res.status} ${res.statusText}: ${txt}`);
  }
  return res.json();
}

// --- Request bodies ---
const POP_URL =
  "https://api.scb.se/OV0104/v1/doris/en/ssd/BE/BE0101/BE0101A/BefolkningNy";
const POP_BODY = {
  query: [
    { code: "Region",       selection: { filter: "item", values: ["00"] } }, // Sweden total
    { code: "Civilstand",   selection: { filter: "all",  values: ["*"] } },
    { code: "Alder",        selection: { filter: "all",  values: ["*"] } },
    { code: "Kon",          selection: { filter: "all",  values: ["*"] } },
    { code: "ContentsCode", selection: { filter: "item", values: ["BE0101N1"] } }, // population
    { code: "Tid",          selection: { filter: "item", values: [
      "2010","2011","2012","2013","2014","2015",
      "2016","2017","2018","2019","2020","2021",
      "2022","2023","2024"
    ] } },
  ],
  response: { format: "JSON" },
};

const DWELL_URL =
  "https://api.scb.se/OV0104/v1/doris/en/ssd/BO/BO0104/BO0104E/LghHustLghtUpplatAr";
const DWELL_BODY = {
  query: [
    { code: "Region",        selection: { filter: "item", values: ["00"] } }, // Sweden total
    { code: "Hustyp",        selection: { filter: "all",  values: ["*"] } },
    { code: "Upplatelseform",selection: { filter: "all",  values: ["*"] } },
    { code: "LghStorlek",    selection: { filter: "all",  values: ["*"] } },
    { code: "Tid",           selection: { filter: "item", values: [
      "2010","2011","2012","2013","2014","2015",
      "2016","2017","2018","2019","2020","2021",
      "2022","2023","2024"
    ] } },
  ],
  response: { format: "JSON" },
};

// --- Helpers to flatten SCB JSON -> [{year, value}] + CSV ---
function toYearValue(scj) {
  // SCB PxWeb JSON returns { data: [{ key: [..., year], values: ["123"] }, ...] }
  return scj.data.map((row) => {
    const year = row.key.at(-1); // last key is time
    const val = Number(row.values[0].replace(/\s/g, "")); // remove spaces
    return { year: Number(year), value: val };
  });
}

function toCSV(rows) {
  return ["year,value", ...rows.map((r) => `${r.year},${r.value}`)].join("\n");
}

try {
  console.log("Fetching Sweden population 2010–2024…");
  const popJSON = await fetchSCB(POP_URL, POP_BODY);
  const popRows = toYearValue(popJSON);
  await writeFile(path.join(outDir, "population_2010_2024.json"), JSON.stringify(popRows, null, 2));
  await writeFile(path.join(outDir, "population_2010_2024.csv"), toCSV(popRows));

  console.log("Fetching Sweden new dwellings 2010–2024…");
  const dwellJSON = await fetchSCB(DWELL_URL, DWELL_BODY);
  const dwellRows = toYearValue(dwellJSON);
  await writeFile(path.join(outDir, "dwellings_2010_2024.json"), JSON.stringify(dwellRows, null, 2));
  await writeFile(path.join(outDir, "dwellings_2010_2024.csv"), toCSV(dwellRows));

  console.log("Done. Files saved to:", outDir);
} catch (err) {
  console.error("Failed:", err);
  process.exit(1);
}
