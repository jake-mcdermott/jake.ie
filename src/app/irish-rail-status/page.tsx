import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import PunctualityView from '@/components/punctuality/View';
import { DAYS, getPunctuality } from '@/components/punctuality/stats';
import { inter } from '@/components/common/fonts';

const TITLE = 'The Missing Irish Rail Status Page';
const PATH = '/irish-rail-status';

const DESCRIPTION = 'How late Irish Rail trains are, checked at every stop and updated every 15 minutes.';

export function generateMetadata(): Metadata {
  const description = DESCRIPTION;
  return {
    title: { absolute: TITLE },
    description,
    alternates: { canonical: PATH },
    openGraph: { title: TITLE, description, url: PATH, type: 'website', siteName: 'Jake.ie' },
    twitter: { card: 'summary', title: TITLE, description },
  };
}

// Rebuilt at most every 15 minutes, in the background: disruptions every 15, stats hourly (see getPunctuality).
export const revalidate = 900;

export default async function IrishRailStatusPage() {
  const data = await getPunctuality();
  // Marks the page as a dataset for search engines (and Google Dataset Search).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: TITLE,
    description: DESCRIPTION,
    url: `https://jake.ie${PATH}`,
    keywords: ['Irish Rail', 'Iarnród Éireann', 'DART', 'train delays', 'punctuality', 'Ireland'],
    creator: { '@type': 'Person', name: 'Jake McDermott', url: 'https://jake.ie' },
    spatialCoverage: 'Ireland',
    temporalCoverage: `P${DAYS}D`,
    isAccessibleForFree: true,
    ...(data ? { dateModified: data.fetchedAt } : {}),
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: 'https://jake.ie/trains/api/stats' }],
  };
  return (
    <div className="min-h-screen flex flex-col" style={{ color: 'var(--foreground)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Header breadcrumb={{ label: 'Irish Rail status' }} />
      <main className="page-content flex-1 w-full px-5 sm:px-6 pt-6 sm:pt-10 pb-16">
        <div className={`pq-page mx-auto ${inter.variable}`} style={{ maxWidth: '42rem' }}>
          <h1 className="page-title">{TITLE}</h1>
          {data ? <PunctualityView data={data} /> : <p className="pq-intro">Data unavailable.</p>}
        </div>
      </main>
      <Footer />
    </div>
  );
}
