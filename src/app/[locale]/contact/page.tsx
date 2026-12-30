import ContactClient from '@/features/about/ContactClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('contact', '/contact');

export default function Page() {
  return <ClientMessages use={['ContactPage']}><ContactClient /></ClientMessages>;
}
