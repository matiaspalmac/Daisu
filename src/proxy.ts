import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/config';
import { PRIVATE_ROUTES } from './lib/constants/routes';

const localize = createMiddleware(routing);
const PRIVATE = new RegExp(`^(/(?:en|es|br))?(?:${PRIVATE_ROUTES.join('|')})(?:/|$)`);

const policy = (scripts: string) => [
  "default-src 'self'",
  `script-src 'self' ${scripts}${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const match = PRIVATE.exec(pathname);

  if (!match) {
    // These pages are built once and shared by everyone, so they cannot carry a nonce
    const response = localize(request);
    response.headers.set('Content-Security-Policy', policy("'unsafe-inline'"));
    return response;
  }

  // Only a hint to skip a useless page: the private layout asks the API whether the session is real
  if (!request.cookies.has('__Host-daisu') && !request.cookies.has('daisu')) {
    const login = new URL(`${match[1] ?? ''}/login`, request.url);
    login.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(login);
  }
  const csp = policy(`'nonce-${btoa(crypto.randomUUID())}'`);
  const headers = new Headers(request.headers);
  headers.set('Content-Security-Policy', csp); // Next.js reads the nonce from here
  const response = localize(new NextRequest(request, { headers }));
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = { matcher: ['/((?!api|_next|.*\\..*).*)'] };
