import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const COOKIE_NAME = 'jake_verified';
const SKIP_PATHS = ['/verify', '/api/verify', '/_next', '/favicon', '/apple-touch-icon', '/site.webmanifest', '/feed.xml'];

// Search engines and link-preview bots: let them through so the site can be
// indexed and shared links render real OpenGraph previews. This is a
// human-verification speed bump for casual/automated traffic, not a
// security boundary — anything gated here is public info either way.
const ALLOWED_BOT_UA = /googlebot|bingbot|duckduckbot|baiduspider|yandexbot|applebot|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|pinterest|redditbot|skypeuripreview|embedly|quora link preview|w3c_validator/i;

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (SKIP_PATHS.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const userAgent = request.headers.get('user-agent') ?? '';
  if (ALLOWED_BOT_UA.test(userAgent)) {
    return NextResponse.next();
  }

  const verified = request.cookies.get(COOKIE_NAME)?.value === 'true';

  if (!verified) {
    const url = request.nextUrl.clone();
    url.pathname = '/verify';
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
