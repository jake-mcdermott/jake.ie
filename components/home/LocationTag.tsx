'use client';

import Link from 'next/link';

const COUNTRY_OVERRIDES: Record<string, string> = {
  HK: 'Hong Kong',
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
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md shadow-sm transition-all duration-300 ease-out"
        style={{
          background: 'color-mix(in srgb, var(--background) 60%, transparent)',
          border: '1px solid color-mix(in srgb, var(--text-muted) 30%, transparent)',
          color: 'var(--text-secondary)',
        }}
      >
        <span className="font-medium">
          Currently in:{' '}
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {city}, {country}
          </span>{' '}
          {flag}
        </span>
      </Link>
    </div>
  );
}
