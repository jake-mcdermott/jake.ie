// app/crime/about/AboutClient.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/common/Header";

export default function AboutClient() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)] min-h-screen">
      <Header breadcrumb={{ label: "About" }} />
      <div className="mx-auto max-w-3xl px-6 pt-12 pb-12">
        <Link
          href="/crime"
          className="text-[var(--accent-light)] hover:underline text-sm mb-6 inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <h1 className="text-3xl font-bold mb-3">Info about this project</h1>
        <p className="text-[var(--text-secondary)] mb-6">
          This dashboard presents visual insights into crime statistics across Ireland’s Garda
          subdivisions. The data is layered on interactive maps and filtered by year, region, and
          offence type.
        </p>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">Data Sources</h2>
        <p className="text-[var(--text-muted)] mb-4">
          All crime data comes from public datasets provided by the{" "}
          <a
            href="https://data.cso.ie/table/CJA07"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            Central Statistics Office (CSO)
          </a>{" "}
          and{" "}
          <a
            href="https://www.arcgis.com/home/item.html?id=647d12feb1444d63bb24f672ff6d9ffa"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            An Garda Síochána Mapping Section
          </a>
          . Geographical subdivision data is based on officially published GeoJSON boundaries.
        </p>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">Methodology</h2>
        <ul className="list-disc list-inside text-[var(--text-muted)] space-y-1 mb-6">
          <li>Crime totals are summed by year and offence category.</li>
          <li>Each subdivision corresponds to one Garda station.</li>
          <li>Per-capita metrics are calculated per 1,000 residents in each subdivision.</li>
          <li>Subdivisions are ranked within their counties to identify high or low crime areas.</li>
          <li>All data is static and may reflect reporting delays or rounding.</li>
        </ul>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">
          Use in Publishing & Content
        </h2>
        <div className="rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4 mb-6">
          <p className="text-[var(--text-secondary)]">
            You’re welcome to quote, screenshot or embed insights from this dashboard for articles,
            posts, reports or videos. Please provide <span className="font-semibold">full credit</span>{" "}
            and direct readers back to{" "}
            <a
              href="https://jake.ie/crime"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-light)] hover:underline"
            >
              Jake.ie
            </a>.
          </p>
          <div className="mt-3 rounded bg-[var(--surface-alt)] px-3 py-2 text-sm text-[var(--text-secondary)]">
            Attribution example:{" "}
            <span className="whitespace-nowrap">
              “Source:{" "}
              <a
                href="https://jake.ie/crime"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-light)] hover:underline"
              >
                Ireland Crime Dashboard (Jake.ie)
              </a>
              ”
            </span>
          </div>
        </div>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">Credits</h2>
        <p className="text-[var(--text-muted)] mb-2">
          Built by{" "}
          <a
            href="https://jake.ie"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            Jake.ie
          </a>{" "}
          using open public data and NextJS. This site is not affiliated with the CSO
          or An Garda Síochána.
        </p>

        <p className="text-[var(--text-muted)] text-sm">
          Found an error or have a correction?{" "}
          <a href="mailto:mail@jake.ie" className="text-[var(--accent-light)] hover:underline">
            Contact mail@jake.ie
          </a>
          .
        </p>
      </div>
    </main>
  );
}
