import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/routing';
import { getSessionUser } from '@/lib/api/server';

/** Reading the session's cookie also makes these pages dynamic, as their nonce needs. */
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  if ((await getSessionUser()) === null) redirect({ href: '/login', locale: await getLocale() });
  return children;
}
