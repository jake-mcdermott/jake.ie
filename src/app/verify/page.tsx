import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verify',
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ from?: string; error?: string }>;
}

export default async function VerifyPage({ searchParams }: Props) {
  const params = await searchParams;
  const from = params.from ?? '/';
  const error = params.error === '1';

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '360px',
        padding: '0 1.5rem',
      }}>
        <p style={{
          fontSize: '1rem',
          color: 'var(--text-primary, #fff)',
          marginBottom: '1.25rem',
        }}>
          What is Jake&apos;s favourite county?
        </p>

        <form action="/api/verify" method="POST">
          <input type="hidden" name="from" value={from} />

          <input
            type="text"
            name="answer"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              background: 'transparent',
              border: '1px solid var(--border, #252523)',
              borderRadius: '4px',
              color: 'var(--foreground, #ededed)',
              fontSize: '1rem',
              outline: 'none',
              boxSizing: 'border-box',
              borderColor: error ? '#c0392b' : undefined,
            }}
          />

          {error && (
            <p style={{
              marginTop: '0.4rem',
              fontSize: '0.85rem',
              color: '#c0392b',
            }}>
              Incorrect, try again.
            </p>
          )}

          <button
            type="submit"
            style={{
              marginTop: '0.75rem',
              width: '100%',
              padding: '0.5rem',
              background: 'var(--accent, #3d6fa8)',
              border: 'none',
              borderRadius: '4px',
              color: '#fff',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            Continue
          </button>
        </form>

        <p style={{
          marginTop: '2rem',
          fontSize: '0.85rem',
          color: 'var(--text-muted, #9ca3af)',
        }}>
          If you want access, email me at{' '}
          <a href="mailto:mail@jake.ie" style={{ color: 'inherit' }}>mail@jake.ie</a>
        </p>
      </div>
    </main>
  );
}
