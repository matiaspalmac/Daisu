import LanguagesClient from '@/features/languages/LanguagesClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('languages', '/languages');

export default function Page() {
  return <ClientMessages use={['LanguagesPage']}><LanguagesClient /></ClientMessages>;
}
