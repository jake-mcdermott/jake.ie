import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { getAllPosts } from '@/lib/posts';

export const metadata: Metadata = {
  title: 'Posts',
  description: 'Thoughts, articles and random musings from Jake McDermott.',
  alternates: { canonical: '/posts' },
};

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className="min-h-screen flex flex-col" style={{ color: 'var(--foreground)' }}>
      <Header breadcrumb={{ label: 'Posts', href: '/posts' }} />

      <main className="page-content flex-1 mx-auto w-full px-6 pt-10 pb-24" style={{ maxWidth: '780px' }}>
        {posts.length === 0 ? (
          <p style={{ color: '#444', fontSize: '0.9rem' }}>Nothing here yet.</p>
        ) : (
          <div className="flex flex-col" style={{ gap: '1.75rem' }}>
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/posts/${post.slug}`}
                className="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 gap-0.5"
              >
                <span
                  style={{ fontSize: '1rem', color: 'var(--text-secondary)', letterSpacing: '-0.01em' }}
                  className="transition-colors duration-150 group-hover:opacity-100"
                >
                  {post.title}
                </span>
                <span
                  className="shrink-0 tabular-nums"
                  style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                >
                  {formatDate(post.date)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
