import { NextRequest, NextResponse } from 'next/server';

const CORRECT_ANSWER = 'leitrim';
const COOKIE_NAME = 'jake_verified';
const COOKIE_DAYS = 30;

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const answer = (formData.get('answer') as string ?? '').trim().toLowerCase();
  const from = (formData.get('from') as string ?? '/');

  // Sanitise the redirect target — must be a relative path
  const redirectTo = from.startsWith('/') && !from.startsWith('//') ? from : '/';

  if (answer !== CORRECT_ANSWER) {
    // Wrong answer — redirect back to verify with error flag
    const url = request.nextUrl.clone();
    url.pathname = '/verify';
    url.searchParams.set('from', redirectTo);
    url.searchParams.set('error', '1');
    return NextResponse.redirect(url, { status: 303 });
  }

  // Correct — set HttpOnly cookie and redirect to the original destination
  const response = NextResponse.redirect(new URL(redirectTo, request.url), { status: 303 });
  response.cookies.set(COOKIE_NAME, 'true', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_DAYS * 24 * 60 * 60,
    secure: process.env.NODE_ENV === 'production',
  });

  return response;
}
