'use client';
import Link from 'next/link';

export default function LocationTag({ city, countryCode }: { city: string; countryCode: string }) {
  const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
  const country = countryNames.of(countryCode);
  const flag = countryCode.toUpperCase().replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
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
