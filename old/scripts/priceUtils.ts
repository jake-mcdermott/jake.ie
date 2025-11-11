import Papa, { ParseResult } from 'papaparse';

export const parseCSV = async (csvData: string) => {
  return new Promise<{ price: number }[]>((resolve, reject) => {
    Papa.parse(csvData, {
      header: true, // Treats the first row as header
      skipEmptyLines: true, // Skips empty lines
      complete: (result: ParseResult<any>) => { // Explicitly typing the result
        try {
          const parsedData = result.data.map((row: any) => ({
            price: parseFloat(row['Price (€)'].replace('€', '').replace(',', '').trim()) // Extract and clean the price
          }));
          resolve(parsedData);
        } catch (error: any) { // Typing error as 'any' or 'Error'
          reject(error);
        }
      },
      error: (error: any) => { // Typing error as 'any' or 'Error'
        reject(error);
      }
    });
  });
};

// Correctly exporting the function
export const calculateAveragePrice = (data: { price: number }[]): number => {
    const total = data.reduce((sum, { price }) => sum + price, 0);
    return total / data.length;
};
  