'use client';

import { useEffect, useState } from 'react';
import { InfoIcon, XIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';

interface Announcement {
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

const TONES = { info: 'tone-primary', warning: 'tone-warning', error: 'tone-danger', success: 'tone-success' };

export default function SystemAnnouncementBanner() {
  const t = useTranslations('SystemAnnouncement');
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [dismissed, setDismissed] = useState(''); // the message that was closed: a new one shows again

  useEffect(() => {
    const read = () => fetch('/api/announcement').then(res => (res.ok ? res.json() : null)).then(setAnnouncement, () => { /* the next try */ });
    read();
    const interval = setInterval(read, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const shown = announcement?.message && announcement.message !== dismissed ? announcement : null;
  return (
    <div role="status">
      {shown && (
        <div className={`${TONES[shown.type] ?? TONES.info} px-4 py-2 flex items-center justify-center gap-3 text-sm text-[var(--tone)] bg-[color-mix(in_srgb,var(--tone)_10%,var(--surface))] border-b border-[var(--border)]`}>
          <InfoIcon size={18} weight="fill" className="flex-shrink-0" />
          <span className="font-medium break-words min-w-0">{shown.message}</span>
          <button onClick={() => setDismissed(shown.message)} aria-label={t('dismiss')} className="btn btn-icon hover:bg-[var(--surface2)]"><XIcon size={16} /></button>
        </div>
      )}
    </div>
  );
}
