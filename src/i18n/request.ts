import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { routing } from './config';

export default getRequestConfig(async params => {
  const locale = params.locale ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, locale)) notFound();
  return { locale, messages: (await import(`../../locales/${locale}.json`)).default };
});
