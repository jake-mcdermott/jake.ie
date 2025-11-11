// app/crime/about/page.tsx  (SERVER)
import type { Metadata } from "next";
import AboutClient from "../../../../components/crime/AboutClient";

export const metadata: Metadata = {
  title: "Info about this project – Jake.ie",
  description:
    "Sources, methodology, caveats, and attribution guidelines for the Ireland Crime Dashboard.",
  alternates: { canonical: "/crime/about" },
  openGraph: {
    title: "Info about this project – Jake.ie",
    description:
      "Sources, methodology, caveats, and attribution guidelines for the Ireland Crime Dashboard.",
    url: "/crime/about",
    type: "article",
    siteName: "Jake.ie",
    images: ["/blueman.jpg"], // adjust if you have it
  },
  twitter: {
    card: "summary_large_image",
    title: "Info about this project – Jake.ie",
    description:
      "Sources, methodology, caveats, and attribution guidelines for the Ireland Crime Dashboard.",
      images: ["/blueman.jpg"], // adjust if you have it
    },
};

export default function AboutPage() {
  return <AboutClient />;
}
