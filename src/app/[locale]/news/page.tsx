import NewsClient from '@/features/news/NewsClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('news', '/news');

export default function Page() {
  return <ClientMessages use={['News', 'Common']}><NewsClient /></ClientMessages>;
}
