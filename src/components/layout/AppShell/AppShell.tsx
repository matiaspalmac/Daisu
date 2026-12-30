'use client';

import { useLayoutEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';
import Header from '@/components/layout/Header';
import SystemAnnouncementBanner from '@/components/system-announcement-banner';
import AgeGate from '@/features/auth/AgeGate';
import { useSession } from '@/lib/session';

export default function AppShell({ footer, children }: { footer: React.ReactNode; children: React.ReactNode }) {
  // On an unknown address Next.js builds the whole page in the browser, where /theme.js does not run. The same rule as there.
  useLayoutEffect(() => {
    const theme = localStorage.getItem('daisu-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []);
  const t = useTranslations('Header');
  const pathname = usePathname();
  const user = useSession().data?.user;
  const isChatRoute = /^\/(chat|messages)\/?$/.test(pathname);

  if (user && user.age !== 'ok') {
    return /^\/(terms|privacy|contact)\/?$/.test(pathname) ? <main>{children}</main> : <main><AgeGate user={user} /></main>;
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className={isChatRoute ? 'h-dvh flex flex-col' : undefined}>
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[var(--surface)] focus:text-[var(--text)] focus:font-semibold">{t('skip')}</a>
        <Header />
        <SystemAnnouncementBanner />
        <main id="content" tabIndex={-1} className={isChatRoute ? 'flex-1 min-h-0 overflow-hidden !outline-none' : 'min-h-[calc(100vh-var(--nav-h))] !outline-none'}>{children}</main>
        {!isChatRoute && footer}
      </div>
    </MotionConfig>
  );
}
