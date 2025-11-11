import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const county = url.searchParams.get('county') || ''; // Get the county from query params
  const fromYear = parseInt(url.searchParams.get('fromYear') || '2000'); // Get the fromYear
  const toYear = parseInt(url.searchParams.get('toYear') || '2025'); // Get the toYear

  try {
    // Dynamically resolve the path relative to the project root
    const jsonFilePath = path.join(process.cwd(), 'data', 'averagePricesPerCountyPerYear.json');

    console.log("Resolved JSON file path:", jsonFilePath); // Log the path for debugging

    if (!fs.existsSync(jsonFilePath)) {
      return new Response(JSON.stringify({ error: 'File not found.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const rawData = fs.readFileSync(jsonFilePath, 'utf-8');
    const data = JSON.parse(rawData);

    const allYearAvgPrices: { year: string; price: number }[] = [];

    // If a county is specified, filter data by that county
    if (county) {
      for (const year in data) {
        if (data[year][county] && parseInt(year) >= fromYear && parseInt(year) <= toYear) {
          allYearAvgPrices.push({ year, price: data[year][county] });
        }
      }
    } else {
      // If no county is specified, include data for all counties within the year range
      for (const year in data) {
        for (const county in data[year]) {
          if (parseInt(year) >= fromYear && parseInt(year) <= toYear) {
            allYearAvgPrices.push({ year, price: data[year][county] });
          }
        }
      }
    }

    // Sort the data by year
    allYearAvgPrices.sort((a, b) => (parseInt(a.year) > parseInt(b.year) ? 1 : -1));

    // Return the year averages as a response
    return new Response(JSON.stringify(allYearAvgPrices), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error reading JSON:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unexpected error occurred.' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
