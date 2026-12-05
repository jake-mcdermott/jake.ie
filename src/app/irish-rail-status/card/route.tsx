import { ImageResponse } from 'next/og';
import { getPunctuality, pct, todayPct, type Day } from '@/components/punctuality/stats';

// The image "Copy card" copies: the page's figures on one square card, Irish rule.
// Redrawn with the page (every 15 minutes at most).
export const revalidate = 900;

const SIZE = { width: 1200, height: 1200 };
const GREEN = '#2da44e', AMBER = '#d4a72c', RED = '#cf222e', NONE = '#d0d7de';
const colour = (v: number | null) => (v == null ? NONE : v >= 90 ? GREEN : v >= 75 ? AMBER : RED);
const p1 = (v: number | null) => (v == null ? '–' : `${v.toFixed(1)}%`);
const dateLine = (iso: string) => new Intl.DateTimeFormat('en-IE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Dublin' }).format(new Date(iso));

/** Share of stops on time over some days, weighted by stops. */
function over(days: Day[]): number | null {
  let w = 0, sum = 0;
  for (const d of days) {
    const v = d.trains ? pct(d, 'irish') : null;
    if (v == null) continue;
    const n = d.stops ?? d.trains;
    w += n; sum += v * n;
  }
  return w ? sum / w : null;
}

export async function GET() {
  const data = await getPunctuality();
  if (!data) return new Response('Data unavailable', { status: 503 });
  const period = pct(data.everyStation, 'irish');
  const today = todayPct(data);
  const week = data.hasDaily ? over(data.strips[0]!.days.slice(-7)) : null;
  const tiles: [string, string, string | null][] = [
    ['Today', p1(today), colour(today)],
    ['Last 7 days', p1(week), colour(week)],
    ['Avg delay', `${data.everyStation.avgLateMin ?? '–'} min`, null],
    ['Worst 10%', `${data.everyStation.p90LateMin ?? '–'} min`, null],
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '56px 64px', background: '#ffffff', color: '#111111', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', fontSize: 46, fontWeight: 700, letterSpacing: '-0.03em' }}>The Missing Irish Rail Status Page</div>
        <div style={{ display: 'flex', marginTop: 6, fontSize: 26, color: '#57606a' }}>{dateLine(data.fetchedAt)}</div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 30 }}>
          <div style={{ display: 'flex', fontSize: 132, fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 1, color: colour(period) }}>{p1(period)}</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#57606a' }}>{`on time over the last ${data.days} days`}</div>
        </div>

        <div style={{ display: 'flex', marginTop: 28, border: '2px solid #d0d7de', borderRadius: 14 }}>
          {tiles.map(([label, value, c], i) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '16px 20px', borderLeft: i ? '2px solid #d0d7de' : 'none' }}>
              <div style={{ display: 'flex', fontSize: 22, color: '#57606a' }}>{label}</div>
              <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: c ?? '#111111' }}>{value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 34, marginTop: 40 }}>
          {data.strips.map((s) => (
            <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26 }}>
                <span style={{ fontWeight: 700 }}>{s.label}</span>
                <span style={{ color: '#57606a' }}>{p1(pct(s.figures, 'irish'))}</span>
              </div>
              {data.hasDaily ? (
                <div style={{ display: 'flex', gap: 5, height: 60 }}>
                  {s.days.map((d) => <div key={d.date} style={{ display: 'flex', flex: 1, borderRadius: 4, background: colour(d.trains ? pct(d, 'irish') : null) }} />)}
                </div>
              ) : (
                <div style={{ display: 'flex', height: 16, borderRadius: 8, background: NONE }}>
                  <div style={{ display: 'flex', width: `${pct(s.figures, 'irish') ?? 0}%`, borderRadius: 8, background: colour(pct(s.figures, 'irish')) }} />
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flex: 1 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 24, color: '#57606a' }}>
          <span>On time: within 5 min (10 for intercity), at every stop</span>
          <span style={{ fontWeight: 700, color: '#111111' }}>jake.ie/irish-rail-status</span>
        </div>
      </div>
    ),
    SIZE,
  );
}
