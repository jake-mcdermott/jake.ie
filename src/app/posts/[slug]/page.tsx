import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import { getAllSlugs, getPostBySlug } from '@/lib/posts';
import { mdxComponents } from '@/components/blog/mdx/components';

const mdxOptions = { mdxOptions: { remarkPlugins: [remarkGfm] } };

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = getPostBySlug(slug);
    return {
      title: post.title,
      description: post.excerpt || undefined,
      alternates: { canonical: `/posts/${slug}` },
      openGraph: {
        title: `${post.title} - Jake.ie`,
        description: post.excerpt || undefined,
        url: `/posts/${slug}`,
        type: 'article',
        publishedTime: post.date || undefined,
      },
    };
  } catch {
    return {};
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;

  let post;
  try {
    post = getPostBySlug(slug);
  } catch {
    notFound();
  }

  const formattedDate = post.date
    ? new Date(post.date).toLocaleDateString('en-IE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
      <Header breadcrumb={{ label: 'Posts', href: '/posts' }} />

      <main
        className="flex-1 mx-auto w-full px-6 pt-10 pb-24"
        style={{ maxWidth: '780px' }}
      >
        {/* Header */}
        <header style={{ marginBottom: '2.5rem' }}>
          <h1
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
              marginBottom: '1rem',
            }}
          >
            {post.title}
          </h1>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '1.25rem' }}>
            {formattedDate && (
              <span style={{ color: 'var(--accent)' }}>{formattedDate}</span>
            )}
            <span>{post.readingTime} min read</span>
          </div>
        </header>

        <div style={{ borderTop: '1px solid var(--border)', marginBottom: '2.5rem' }} />

        {/* Body */}
        <article className="prose-blog">
          <MDXRemote
            source={post.content}
            components={mdxComponents}
            options={mdxOptions}
          />
        </article>

        <div style={{ borderTop: '1px solid #252523', marginTop: '3.5rem' }} />
      </main>

      <Footer />
    </div>
  );
}
