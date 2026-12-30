import type { MetadataRoute } from 'next';
import { ARTICLES } from '@/features/news/articles';
import { languageAlternates } from '@/i18n/metadata';
import { INDEXED_ROUTES } from '@/lib/constants/routes';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_URL || 'http://localhost:3000';
  return [...INDEXED_ROUTES, ...ARTICLES.map(a => `/news/${a.slug}`)].map(path => {
    const languages = Object.fromEntries(Object.entries(languageAlternates(path)).map(([locale, url]) => [locale, base + url]));
    return { url: languages['x-default'], alternates: { languages } };
  });
}
