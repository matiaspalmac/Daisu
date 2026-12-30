import SearchClient from '@/features/search/SearchClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('search');

export default function Page() {
  return <ClientMessages use={['Search', 'Languages']}><SearchClient /></ClientMessages>;
}
