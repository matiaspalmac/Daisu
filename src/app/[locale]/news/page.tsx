import { useLocale } from 'next-intl';
import { ARTICLES } from '@/features/news/articles';
import NewsClient from '@/features/news/NewsClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('news', '/news');

export default function Page() {
  const locale = useLocale();
  const news = ARTICLES.map(({ slug, date, image, title, summary, sources }) =>
    ({ slug, date, image: image.src, alt: image.alt[locale], title: title[locale], summary: summary[locale], outlet: sources.map(s => s.outlet).join(', ') }));
  return <ClientMessages use={['News', 'Languages']}><NewsClient news={news} /></ClientMessages>;
}
