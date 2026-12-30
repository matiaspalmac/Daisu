import type { Metadata, Route } from 'next';
import type { Messages } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { routing } from './config';
import { getPathname } from './routing';

/** The same page in every language, for search engines. */
export const languageAlternates = (path: string) => ({
  ...Object.fromEntries(routing.locales.map(locale => [locale, getPathname({ href: path, locale })])),
  'x-default': getPathname({ href: path, locale: routing.defaultLocale }),
}) as Record<string, Route>;

/** `generateMetadata` for a page: public pages have a description and can be indexed. */
export const pageMetadata = (key: keyof Messages['Meta'], path?: string) => async (): Promise<Metadata> => {
  const locale = await getLocale();
  const t = await getTranslations('Meta');
  if (!path) return { title: t(`${key}.title`), robots: { index: false } };
  const title = t(`${key}.title`);
  const description = t(`${key}.description` as Parameters<typeof t>[0]);
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: getPathname({ href: path, locale }), languages: languageAlternates(path) },
    openGraph: { title, description, images: '/brand/og.jpg', locale: locale.replace('-', '_'), siteName: 'Daisu', type: 'website' },
  };
};
