'use client';

import Link from 'next/link';

const COUNTRY_OVERRIDES: Record<string, string> = {
  HK: 'Hong Kong',
  // add any other exceptions here if you see them
};

export default function LocationTag({ city, countryCode }: { city: string; countryCode: string }) {
  const country = COUNTRY_OVERRIDES[countryCode.toUpperCase()] ?? countryCode.toUpperCase();

  const flag = countryCode
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${city}, ${country}`)}`;

  return (
    <div className="mt-4 text-sm pb-4">
      <Link
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="
          inline-flex items-center gap-2
          px-4 py-2 rounded-full
          bg-white/60 dark:bg-black/40
          backdrop-blur-md
          border border-gray-300/50 dark:border-gray-700/50
          text-gray-900 dark:text-gray-200
          hover:bg-white/80 dark:hover:bg-black/60
          hover:border-gray-400/70 dark:hover:border-gray-500/60
          transition-all duration-300 ease-out
          shadow-sm dark:shadow-black/20
        "
      >
        <span className="font-medium">
          Currently in: <span className="font-semibold text-gray-800 dark:text-gray-100">{city}, {country}</span> {flag}
        </span>
      </Link>
    </div>
  );
}