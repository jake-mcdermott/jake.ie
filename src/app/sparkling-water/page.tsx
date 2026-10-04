import type { Metadata } from "next";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import SparklingWaterClient from "@/components/sparkling-water/SparklingWaterClient";

const title = "Sparkling Water Power Rankings - Jake.ie";
const description =
  "Definitive power rankings of sparkling waters, scored on taste, power output and price. No flavours allowed.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/sparkling-water" },
  openGraph: {
    title,
    description,
    url: "/sparkling-water",
    type: "website",
    siteName: "Jake.ie",
    images: ["/blueman.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/blueman.jpg"],
  },
};

export default function SparklingWaterPage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      <Header breadcrumb={{ label: "Sparkling Water" }} />
      <main className="page-content flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <SparklingWaterClient />
      </main>
      <Footer />
    </div>
  );
}
