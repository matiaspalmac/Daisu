import { defineRouting } from 'next-intl/routing';

// Apart from ./routing because the proxy cannot load the navigation helpers
export const routing = defineRouting({
  locales: ['es', 'en', 'pt-BR'],
  defaultLocale: 'es',
  localePrefix: { mode: 'as-needed', prefixes: { 'pt-BR': '/br' } },
});
