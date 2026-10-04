import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/common/Header';
import PressDetailClient from '@/components/gov/PressDetailClient';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Next doesn't reliably decode non-ASCII percent-escapes in dynamic segments,
// so the raw param can arrive as "t%C3%A1naiste-..." instead of "tánaiste-...".
function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

type Props = { params: Promise<{ date: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  return {
    title: `Irish government press release — ${date} - Jake.ie`,
    description: 'Full text of an Irish government press release, archived from gov.ie.',
  };
}

export default async function GovPressPage({ params }: Props) {
  const { date, slug } = await params;
  if (!DATE_RE.test(date)) notFound();
  return (
    <main className="bg-[var(--background)] text-[var(--foreground)] min-h-screen">
      <Header breadcrumb={{ label: 'Gov', href: '/gov' }} />
      <PressDetailClient date={date} slug={safeDecode(slug)} />
    </main>
  );
}
