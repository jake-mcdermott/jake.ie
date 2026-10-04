import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/common/Header';
import GovClient from '@/components/gov/GovClient';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type Props = { params: Promise<{ date: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  const title = DATE_RE.test(date)
    ? `Irish government activity — ${date} - Jake.ie`
    : 'What is the Irish government doing today? - Jake.ie';
  return {
    title,
    description:
      'A daily digest of Irish government activity — Oireachtas debates, votes, bills, and gov.ie press releases — pulled and archived automatically.',
    alternates: { canonical: `/gov/${date}` },
  };
}

export default async function GovDatePage({ params }: Props) {
  const { date } = await params;
  if (!DATE_RE.test(date)) notFound();
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)] min-h-screen">
      <Header breadcrumb={{ label: 'Gov', href: '/gov' }} />
      <GovClient date={date} />
    </main>
  );
}
