const COUNTRY_OVERRIDES: Record<string, string> = {
  HK: 'Hong Kong',
};

/** Where I am right now: a quiet detail under the name, not a button. */
export default function LocationTag({ city, countryCode }: { city: string; countryCode: string }) {
  const country = COUNTRY_OVERRIDES[countryCode.toUpperCase()] ?? countryCode.toUpperCase();

  const flag = countryCode
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${city}, ${country}`)}`;

  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="text-sm text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
    >
      Currently in {city}, {country} {flag}
    </a>
  );
}
