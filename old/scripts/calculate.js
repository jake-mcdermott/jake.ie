const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

// Function to process CSV files, calculate average prices per county per year, and output to a file
const processCsvFiles = async () => {
  try {
    const filePath = '/Users/jake/Downloads/property-price-register/residential-sales'; // Directory path
    const files = fs.readdirSync(filePath).filter((file) => file.startsWith('PPR-') && file.endsWith('.csv'));

    // To store the averages per county per year
    const avgPrices = {};

    // Loop through each CSV file
    for (let file of files) {
      const csvData = fs.readFileSync(path.join(filePath, file), 'utf-8');

      // Parse the CSV file using PapaParse
      const parsedData = Papa.parse(csvData, {
        header: true,
        skipEmptyLines: true,
      });

      const headers = parsedData.meta.fields;

      // Normalize the headers and try to find the price column (remove spaces, special chars)
      const priceColumn = headers.find(header => {
        const normalizedHeader = header.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();  // Normalize by removing special chars
        return normalizedHeader.includes('price');  // Look for price-related headers
      });

      const countyColumn = headers.find(header => header.toLowerCase().includes('county'));
      const dateColumn = headers.find(header => header.toLowerCase().includes('date of sale'));

      if (!priceColumn || !countyColumn || !dateColumn) {
        console.error(`Missing required columns in file: ${file}`);
        continue; // Skip this file if any required column is missing
      }

      console.log(`Processing file: ${file}`);

      // Iterate through each row in the CSV data
      parsedData.data.forEach((row) => {
        let price = row[priceColumn];
        let county = row[countyColumn]?.trim() || '';
        let date = row[dateColumn];

        // Extract the year from the date (assumed format: dd/mm/yyyy)
        const year = date ? date.split('/')[2] : null;

        // If any required fields are missing or invalid, skip this row
        if (!price || !county || !year) return;

        // Clean the price value (remove currency symbol, commas, and convert to a number)
        price = price.replace(/�/g, '€').replace('€', '').replace(',', '').trim();
        const parsedPrice = parseFloat(price);

        // If the price is a valid number, process it
        if (!isNaN(parsedPrice)) {
          if (!avgPrices[year]) {
            avgPrices[year] = {};
          }
          if (!avgPrices[year][county]) {
            avgPrices[year][county] = {
              total: 0,
              count: 0,
            };
          }
          avgPrices[year][county].total += parsedPrice;
          avgPrices[year][county].count += 1;
        }
      });
    }

    // Calculate the average price for each county per year (round to nearest integer)
    const result = {};
    for (const year in avgPrices) {
      result[year] = {};
      for (const county in avgPrices[year]) {
        const { total, count } = avgPrices[year][county];
        result[year][county] = Math.round(total / count); // Calculate and round the average to an integer
      }
    }

    // Save the result to a JSON file
    const outputFilePath = path.resolve(__dirname, 'averagePricesPerCountyPerYear.json');
    fs.writeFileSync(outputFilePath, JSON.stringify(result, null, 2));

    console.log('Average prices calculated and saved to averagePricesPerCountyPerYear.json');

  } catch (error) {
    console.error('Error processing files:', error);
  }
};

// Run the function
processCsvFiles();
