// app/property-prices/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import PropertyPricesClient from "../../components/property-prices/PropertyPricesClient";

export const metadata: Metadata = {
  title: "Property Prices - jake.ie",
  description: "Making sense of the Property Price Register...",
  openGraph: {
    title: "Property Prices from jake.ie",
    description: "Making sense of the Property Price Register...",
    url: "https://jake.ie/property-prices",
    siteName: "jake.ie",
    locale: "en_IE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Property Prices from jake.ie",
    description: "Making sense of the Property Price Register...",
  },
};

export default function Page() {
  return(
    <Suspense fallback={<div className="p-6 text-neutral-400">Loading…</div>}>
      <PropertyPricesClient />
    </Suspense>
  );
}
