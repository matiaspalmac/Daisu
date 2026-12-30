import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import type { SessionUser } from '@/lib/types/user';

/** Asks the API who is signed in: null when nobody is, undefined when the API does not answer properly. */
export const getSessionUser = cache(async (): Promise<SessionUser | null | undefined> => {
  const incoming = await headers();
  const res = await fetch(`${process.env.API_URL || 'http://127.0.0.1:3001'}/api/session`, {
    // The address too: the API limits requests by IP, and without it everybody would share the one of this server
    headers: { cookie: incoming.get('cookie') ?? '', 'x-forwarded-for': incoming.get('x-forwarded-for') ?? '' },
    cache: 'no-store',
  });
  return res.ok ? res.json() : undefined;
});
