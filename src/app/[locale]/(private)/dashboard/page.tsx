import DashboardClient from '@/features/admin/DashboardClient';
import { getLocale } from 'next-intl/server';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';
import { redirect } from '@/i18n/routing';
import { getSessionUser } from '@/lib/api/server';

export const generateMetadata = pageMetadata('dashboard');

export default async function Page() {
  if (!(await getSessionUser())?.isAdmin) redirect({ href: '/', locale: await getLocale() });
  return <ClientMessages use={['Dashboard', 'Voice', 'Photo', 'Languages']}><DashboardClient /></ClientMessages>;
}
