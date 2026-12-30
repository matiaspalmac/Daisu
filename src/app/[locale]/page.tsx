import JsonLd from '@/components/json-ld';
import HomeClient from '@/features/home/HomeClient';
import ClientMessages from '@/i18n/client-messages';
import { routing } from '@/i18n/config';
import { pageMetadata } from '@/i18n/metadata';
import { INSTAGRAM_URL, TIKTOK_URL } from '@/lib/constants/contact';
import { SITE_URL } from '@/lib/constants/site';

export const generateMetadata = pageMetadata('home', '/');

export default function Page() {
  return (
    <>
      <JsonLd data={[
        { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Daisu', url: SITE_URL, logo: `${SITE_URL}/brand/icon-512.png`, sameAs: [INSTAGRAM_URL, TIKTOK_URL] },
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Daisu', url: SITE_URL, inLanguage: routing.locales, publisher: { '@id': `${SITE_URL}/#organization` } },
      ]} />
      <ClientMessages use={['HomePage']}><HomeClient /></ClientMessages>
    </>
  );
}
