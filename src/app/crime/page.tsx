// app/crime/page.tsx
import type { Metadata } from "next";
import CrimeClient from "../../../components/crime/CrimeClient";

export const metadata: Metadata = {
  title: "Ireland Crime Dashboard",
  description:
    "Interactive per-capita crime map by Garda subdivision or county. Filter by year, offence type, and browse rankings.",
  alternates: { canonical: "/crime" },
  openGraph: {
    title: "Ireland Crime Dashboard - Jake.ie",
    description:
      "Interactive per-capita crime map by Garda subdivision or county. Filter by year, offence type, and browse rankings.",
    url: "/crime",
    type: "website",
    siteName: "Jake.ie",
    images: ["/blueman.jpg"], // adjust if you have it
  },
  twitter: {
    card: "summary_large_image",
    title: "Ireland Crime Dashboard - Jake.ie",
    description:
      "Interactive per-capita crime map by Garda subdivision or county.",
      images: ["/blueman.jpg"], // adjust if you have it
    },
};

export default function CrimePage() {
  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossOrigin="anonymous" />
      <CrimeClient />
    </>
  );
}
