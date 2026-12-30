import type { MetadataRoute } from 'next';
import { ARTICLES } from '@/features/news/articles';
import { routing } from '@/i18n/config';
import { languageAlternates } from '@/i18n/metadata';
import { INDEXED_ROUTES } from '@/lib/constants/routes';
import { SITE_URL } from '@/lib/constants/site';

/** One entry for each language of each page, and each one names all the others. Only the news have a true date. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; lastModified?: string }[] = [
    ...INDEXED_ROUTES.map(path => ({ path })),
    ...ARTICLES.map(a => ({ path: `/news/${a.slug}`, lastModified: a.date })),
  ];
  return pages.flatMap(({ path, lastModified }) => {
    const languages = Object.fromEntries(Object.entries(languageAlternates(path)).map(([locale, url]) => [locale, SITE_URL + (url === '/' ? '' : url)]));
    return routing.locales.map(locale => ({ url: languages[locale], lastModified, alternates: { languages } }));
  });
}
