'use client';

import { usePathname } from '@/i18n/routing';
import Header from '@/components/layout/Header';
import SystemAnnouncementBanner from '@/components/system-announcement-banner';

export default function AppShell({ footer, children }: { footer: React.ReactNode; children: React.ReactNode }) {
  const isChatRoute = /^\/(chat|messages)\/?$/.test(usePathname());

  if (isChatRoute) {
    return (
      <div className="h-dvh flex flex-col">
        <Header />
        <SystemAnnouncementBanner />
        <main className="flex-1 min-h-0 overflow-hidden">{children}</main>
      </div>
    );
  }
  return (
    <>
      <Header />
      <SystemAnnouncementBanner />
      <main className="min-h-[calc(100vh-var(--nav-h))]">{children}</main>
      {footer}
    </>
  );
}
