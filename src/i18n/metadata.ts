import type { Metadata, Route } from 'next';
import type { Locale, Messages } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { routing } from './config';
import { getPathname } from './routing';

/** The same page in every language, for search engines. */
export const languageAlternates = (path: string) => ({
  ...Object.fromEntries(routing.locales.map(locale => [locale, getPathname({ href: path, locale })])),
  'x-default': getPathname({ href: path, locale: routing.defaultLocale }),
}) as Record<string, Route>;

const OG_LOCALE: Record<Locale, string> = { es: 'es_ES', en: 'en_GB', 'pt-BR': 'pt_BR' };

/** What every page that can be indexed says of itself. `image` is 1200x630. */
export function publicMetadata({ path, locale, title, description, image, article }:
  { path: string; locale: Locale; title: string; description: string; image: { src: string; alt: string }; article?: { date: string } }): Metadata {
  const url = getPathname({ href: path, locale });
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title, description, url, siteName: 'Daisu',
      images: { url: image.src, width: 1200, height: 630, alt: image.alt },
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter(l => l !== locale).map(l => OG_LOCALE[l]),
      ...(article ? { type: 'article', publishedTime: article.date } : { type: 'website' }),
    },
  };
}

/** `generateMetadata` for a page: public pages have a description and can be indexed. */
export const pageMetadata = (key: keyof Messages['Meta'] & string, path?: string) => async (): Promise<Metadata> => {
  const locale = await getLocale();
  const t = await getTranslations('Meta');
  const text = (name: string) => t(name as Parameters<typeof t>[0]);
  if (!path) return { title: text(`${key}.title`), robots: { index: false } };
  return publicMetadata({ path, locale, title: text(`${key}.title`), description: text(`${key}.description`), image: { src: '/brand/og.jpg', alt: t('imageAlt') } });
};
