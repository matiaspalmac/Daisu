import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/config';
import { ARTICLES } from './features/news/articles';
import { ALL_ROUTES, PRIVATE_ROUTES } from './lib/constants/routes';

const localize = createMiddleware(routing);
const KNOWN = new Set([...ALL_ROUTES, ...ARTICLES.map(a => `/news/${a.slug}`)]);
const PRIVATE = new RegExp(`^(/(?:en|es|br))?(?:${PRIVATE_ROUTES.join('|')})(?:/|$)`);

const policy = (scripts: string) => [
  "default-src 'self'",
  `script-src 'self' ${scripts}${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${process.env.NEXT_PUBLIC_WS_URL ?? ''}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, prefix = '', path] = /^(?:\/(en|br)(?=\/|$))?(.*?)\/?$/.exec(pathname)!;

  if (!KNOWN.has(path || '/')) {
    const response = localize(request);
    if (response.headers.has('location')) return response; // to the address in the language of the visitor
    const locale = prefix === 'br' ? 'pt-BR' : prefix || routing.defaultLocale;
    return NextResponse.rewrite(new URL(`/${locale}/404`, request.url), { status: 404, headers: { 'Content-Security-Policy': policy("'unsafe-inline'") } });
  }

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
