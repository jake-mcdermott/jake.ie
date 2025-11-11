import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

type Entry = {
  county: string;
  year: number;
  price: number;
  address: string;
  date: string;
};

type ExpensiveJSON = Record<string /*year*/, Record<string /*county*/, Entry>>;

function readMostExpensive(): ExpensiveJSON {
  const filePath = path.join(process.cwd(), "data", "mostExpensiveByCountyByYear.json");
  if (!fs.existsSync(filePath)) {
    throw new Error("mostExpensiveByCountyByYear.json not found");
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const countiesParam = searchParams.get("counties") || "";
    const fromYear = Number(searchParams.get("fromYear") || "2010");
    const toYear = Number(searchParams.get("toYear") || "2025");

    const selectedCounties = countiesParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!Number.isFinite(fromYear) || !Number.isFinite(toYear) || fromYear > toYear) {
      return NextResponse.json(
        { error: "Invalid year range. Ensure fromYear <= toYear." },
        { status: 400 }
      );
    }

    const data = readMostExpensive();

    const allYears = Object.keys(data)
      .map(Number)
      .filter((y) => Number.isFinite(y) && y >= fromYear && y <= toYear)
      .sort((a, b) => a - b);

    // Build county universe if none specified
    const allCounties =
      allYears.length > 0
        ? Array.from(
            new Set(
              allYears.flatMap((y) => Object.keys(data[String(y)] || {}))
            )
          )
        : [];

    const counties = selectedCounties.length ? selectedCounties : allCounties;

    // For the given range, find the single most expensive entry per county
    const perCountyMax: Record<string, Entry> = {};

    for (const county of counties) {
      for (const y of allYears) {
        const entry = data[String(y)]?.[county];
        if (!entry) continue;
        if (!perCountyMax[county] || entry.price > perCountyMax[county].price) {
          perCountyMax[county] = entry;
        }
      }
    }

    const res = NextResponse.json(perCountyMax);
    res.headers.set("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
    return res;
  } catch (err: any) {
    console.error("/api/most-expensive error:", err);
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 });
  }
}
