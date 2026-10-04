import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Header from '@/components/common/Header';

export const metadata: Metadata = {
  title: 'About /gov - Jake.ie',
  description: 'Sources and methodology behind the Irish government daily activity digest.',
  alternates: { canonical: '/gov/about' },
};

export default function GovAboutPage() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)] min-h-screen">
      <Header breadcrumb={{ label: 'Gov', href: '/gov' }} />
      <div className="mx-auto max-w-2xl px-6 pt-12 pb-12">
        <Link
          href="/gov"
          className="text-[var(--accent-light)] hover:underline text-sm mb-6 inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to today</span>
        </Link>

        <h1 className="text-3xl font-bold mb-3">About this page</h1>
        <p className="text-[var(--text-secondary)] mb-6">
          A daily, automated answer to &ldquo;what is the Irish government doing today?&rdquo; No AI
          summarization — just a structured feed of what public sources actually published, grouped by
          type.
        </p>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">Sources</h2>
        <ul className="list-disc list-inside text-[var(--text-muted)] space-y-1 mb-6">
          <li>
            <a
              href="https://api.oireachtas.ie/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-light)] hover:underline"
            >
              Oireachtas Open Data API
            </a>{' '}
            — Dáil and Seanad debates, divisions (votes), parliamentary questions, and bill/legislation
            events for the day.
          </li>
          <li>
            <a
              href="https://www.gov.ie/en/publications/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-light)] hover:underline"
            >
              gov.ie
            </a>{' '}
            — press releases and speeches published by government departments that day. Items whose
            title mentions Cabinet are labelled separately, since cabinet decisions themselves aren&apos;t
            published in machine-readable form.
          </li>
        </ul>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">Not (yet) included</h2>
        <p className="text-[var(--text-muted)] mb-6">
          Statutory instruments from the electronic Irish Statute Book aren&apos;t included — that list
          is rendered client-side with no public API behind it. Cabinet decisions themselves are never
          published in structured form, only the press coverage around them.
        </p>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">How it works</h2>
        <p className="text-[var(--text-muted)] mb-4">
          This is &ldquo;git scraping&rdquo;: a{' '}
          <a
            href="https://github.com/jake-mcdermott/jake.ie/blob/main/.github/workflows/gov-daily.yml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            GitHub Action
          </a>{' '}
          runs a{' '}
          <a
            href="https://github.com/jake-mcdermott/jake.ie/blob/main/scripts/gov/fetch.ts"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            fetch script
          </a>{' '}
          once a day, which writes a dated JSON snapshot into the repo and commits it directly. There is
          no database — the commit history of{' '}
          <a
            href="https://github.com/jake-mcdermott/jake.ie/commits/main/public/data/gov"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            public/data/gov
          </a>{' '}
          on GitHub is the historical archive.
        </p>
        <p className="text-[var(--text-muted)] mb-6">
          If a source&apos;s page structure changes and a day&apos;s scrape breaks, that failure is
          recorded alongside whatever data still came through rather than silently dropped — it&apos;ll
          show as a note under that day&apos;s digest.
        </p>

        <h2 className="text-xl font-semibold text-[var(--accent-light)] mt-6 mb-2">Credits</h2>
        <p className="text-[var(--text-muted)] mb-2">
          Built by{' '}
          <a
            href="https://jake.ie"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-light)] hover:underline"
          >
            Jake.ie
          </a>{' '}
          using public data. Not affiliated with the Houses of the Oireachtas or the Government of
          Ireland.
        </p>
        <p className="text-[var(--text-muted)] text-sm">
          Found an error or have a correction?{' '}
          <a href="mailto:mail@jake.ie" className="text-[var(--accent-light)] hover:underline">
            Contact mail@jake.ie
          </a>
          .
        </p>
      </div>
    </main>
  );
}
