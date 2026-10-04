import type { Metadata } from 'next';
import Header from '@/components/common/Header';
import GovClient from '@/components/gov/GovClient';

export const metadata: Metadata = {
  title: 'What is the Irish government doing today? - Jake.ie',
  description:
    'A daily digest of Irish government activity — Oireachtas debates, votes, bills, and gov.ie press releases — pulled and archived automatically.',
  alternates: { canonical: '/gov' },
};

export default function GovPage() {
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)] min-h-screen">
      <Header breadcrumb={{ label: 'Gov' }} />
      <GovClient />
    </main>
  );
}
