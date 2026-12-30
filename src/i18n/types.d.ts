import type messages from '../../locales/es.json';
import type { routing } from './config';

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
