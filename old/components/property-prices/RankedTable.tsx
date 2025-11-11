import React from 'react';

interface PriceData {
  year: string;
  price: number;
}

interface RankedTableProps {
  pricesData: Record<string, PriceData[]>;
}

const RankedTable: React.FC<RankedTableProps> = ({ pricesData }) => {
  // Create a list of years (sorted)
  const years = Object.keys(pricesData).length > 0 ? Object.values(pricesData)[0].map((item) => item.year) : [];

  // Prepare the data for the table by year and sorted by price
  const sortedDataByYear = years.map((year) => {
    const yearlyData = Object.entries(pricesData).map(([county, data]) => {
      const price = data.find((item) => item.year === year)?.price || 0;
      return { county, price };
    });
    // Sort counties by price (highest to lowest)
    yearlyData.sort((a, b) => b.price - a.price);
    return { year, data: yearlyData };
  });

  return (
    <div className="w-full p-6 mt-8 bg-white shadow-md rounded-md">
      <h2 className="text-2xl font-semibold mb-4">County Price Rankings by Year</h2>
      <table className="min-w-full table-auto">
        <thead>
          <tr className="border-b">
            <th className="px-4 py-2 text-left">Year</th>
            <th className="px-4 py-2 text-left">County</th>
            <th className="px-4 py-2 text-left">Price (€)</th>
          </tr>
        </thead>
        <tbody>
          {sortedDataByYear.map(({ year, data }) => (
            data.map(({ county, price }) => (
              <tr key={`${year}-${county}`} className="border-b">
                <td className="px-4 py-2">{year}</td>
                <td className="px-4 py-2">{county}</td>
                <td className="px-4 py-2">{price.toLocaleString()}</td>
              </tr>
            ))
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RankedTable;
