// app/crime/leaderboard/page.tsx
import type React from "react";
import type { Metadata, ResolvingMetadata } from "next";
import { Suspense } from "react";
import Header from "@/components/common/Header";
import LeaderboardClient from "../../../../components/crime/LeaderboardClient";

type Props = {
  searchParams?: { year?: string; crime?: string; county?: string };
};

export async function generateMetadata(
  { searchParams }: Props,
  _parent: ResolvingMetadata
): Promise<Metadata> {
  const year = searchParams?.year ?? "2024";
  const crime = searchParams?.crime ?? "All";
  const title =
    crime === "All"
      ? `Crime Leaderboard ${year} - Jake.ie`
      : `${crime} Leaderboard ${year} - Jake.ie`;

  const canonical = "/crime/leaderboard"; // keep canonical clean
  const ogUrl = `/crime/leaderboard?year=${encodeURIComponent(year)}&crime=${encodeURIComponent(crime)}&county=${encodeURIComponent(searchParams?.county ?? "All")}`;

  return {
    title,
    description:
      "Ranked per-capita crime across Ireland by subdivision or county with filters for year and offence.",
    alternates: { canonical },
    openGraph: {
      title,
      description:
        "Ranked per-capita crime across Ireland by subdivision or county.",
      url: ogUrl,
      type: "website",
      siteName: "Jake.ie",
      images: ["/blueman.jpg"], // adjust if you have it
    },
    twitter: {
      card: "summary_large_image",
      title,
      description:
        "Ranked per-capita crime across Ireland by subdivision or county.",
        images: ["/blueman.jpg"], // adjust if you have it
      },
  };
}

const darkHeaderVars = {
  "--header-bg": "#000000",
  "--header-border": "#1a1a1a",
  "--text-primary": "#ffffff",
  "--text-muted": "#71717a",
} as React.CSSProperties;

export default function LeaderboardPage() {
  return (
    <main className="bg-black text-white min-h-screen" style={darkHeaderVars}>
      <Header />
      <div className="pt-14">
        <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-zinc-400">Loading…</div>}>
          <LeaderboardClient />
        </Suspense>
      </div>
    </main>
  );
}
