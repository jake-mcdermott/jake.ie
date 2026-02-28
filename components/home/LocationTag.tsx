'use client';
import Link from 'next/link';

const COUNTRY_OVERRIDES: Record<string, string> = {
  HK: 'Hong Kong',
  // add any other exceptions here if you see them (e.g. GB, US not needed normally)
};

export default function LocationTag({ city, countryCode }: { city: string; countryCode: string }) {
  const country = COUNTRY_OVERRIDES[countryCode.toUpperCase()] ?? countryCode.toUpperCase();

  const flag = countryCode
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${city}, ${country}`)}`;

  return (
    <div className="mt-4 text-white/60 text-sm pb-4">
      <Link
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-white/10 px-3 py-1 rounded-full hover:bg-white/20 transition"
      >
        Currently in: <span className="font-semibold text-white">{city}, {country} {flag}</span>
      </Link>
    </div>
  );
}
