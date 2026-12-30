import type { Metadata, Viewport } from 'next';
import { Baloo_2, Poppins } from 'next/font/google';
import './globals.css';
import { getTranslations } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { Asker } from '@/components/ui/ask';
import AppShell from '@/components/layout/AppShell';
import Footer from '@/components/layout/Footer';
import ClientMessages from '@/i18n/client-messages';
import { routing } from '@/i18n/config';
import { SITE_URL } from '@/lib/constants/site';
import { SessionProvider } from '@/lib/session';
import { Toaster } from '@/lib/toast';

const display = Baloo_2({ subsets: ['latin', 'latin-ext'], weight: ['700', '800'], variable: '--font-display' });
const body = Poppins({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], variable: '--font-body' });

export const generateStaticParams = () => routing.locales.map(locale => ({ locale }));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Meta');
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('home.title'), template: '%s · Daisu' },
    description: t('home.description'),
    applicationName: 'Daisu',
    icons: {
      icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/brand/icon-48.png', sizes: '48x48', type: 'image/png' }, { url: '/brand/icon.svg', type: 'image/svg+xml' }],
      apple: '/apple-touch-icon.png',
    },
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#fff8f0' }, { media: '(prefers-color-scheme: dark)', color: '#100c3a' }],
};

export default async function RootLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <html lang={await rootLocale()} suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- it must run before the first paint */}
        <script src="/theme.js" />
      </head>
      <body className={`${display.variable} ${body.variable} antialiased`}>
        {/* White die-cut outline of .sticker-text: grow, shrink back to fill the gaps, then round it */}
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <filter id="sticker-outline" x="-15%" y="-30%" width="130%" height="160%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius="24" />
            <feMorphology operator="erode" radius="13" />
            <feGaussianBlur stdDeviation="6" />
            <feComponentTransfer result="shape"><feFuncA type="linear" slope="10" intercept="-4" /></feComponentTransfer>
            <feFlood floodColor="#fff" />
            <feComposite in2="shape" operator="in" />
            <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </svg>
        <ClientMessages use={['Header', 'Notifications', 'Achievements', 'SystemAnnouncement', 'ErrorPages', 'Common', 'Age']}>
          <SessionProvider>
            <AppShell footer={<Footer />}>{children}</AppShell>
            <Asker />
            <Toaster />
          </SessionProvider>
        </ClientMessages>
      </body>
    </html>
  );
}
