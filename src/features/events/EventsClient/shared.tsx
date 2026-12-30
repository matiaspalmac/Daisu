import { CheckCircleIcon, ClockIcon, LightningIcon, RepeatIcon, UserIcon, UsersIcon } from '@phosphor-icons/react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import Flag, { type Language } from '@/components/ui/flag';

export const EVENT_TYPES = ['session', 'workshop', 'challenge', 'meetup', 'ama'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface DaisuEvent {
  id: number;
  title: string;
  description: string;
  type: EventType;
  language: Language;
  level: string;
  starts_at: string;
  ends_at: string | null;
  max_attendees: number | null;
  attendee_count: number;
  weekly: boolean;
  room_id: number | null;
  host_user_id: number;
  host_name?: string;
  is_registered: boolean;
  is_hosting: boolean;
  topic: string;
  questions: string[];
  switch_halfway: boolean;
}

export const isFull = (event: DaisuEvent) => !!event.max_attendees && event.attendee_count >= event.max_attendees;

export function useDate() {
  const format = useFormatter();
  return (iso: string | null) => (iso ? format.dateTime(new Date(iso), { dateStyle: 'medium', timeStyle: 'short' }) : '—');
}

/** The leaf of a calendar. It is decoration: `EventWhen` says the date. */
export function DateLeaf({ iso, className }: { iso: string; className: string }) {
  const locale = useLocale();
  const start = new Date(iso);
  return (
    <p aria-hidden="true" className={`w-16 h-20 flex-shrink-0 rounded-2xl flex flex-col items-center justify-center uppercase text-xs font-semibold ${className}`}>
      {start.toLocaleDateString(locale, { month: 'short' })}
      <span className="text-2xl font-extrabold leading-none" style={{ fontFamily: 'var(--font-display)' }}>{start.getDate()}</span>
      {start.toLocaleDateString(locale, { weekday: 'short' })}
    </p>
  );
}

export function EventWhen({ event }: { event: DaisuEvent }) {
  const languages = useTranslations('Languages');
  const format = useFormatter();
  const start = new Date(event.starts_at);
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
      <time dateTime={event.starts_at} className="inline-flex items-center gap-1.5">
        <ClockIcon size={18} className="flex-shrink-0" /> <span className="sr-only">{format.dateTime(start, { dateStyle: 'full' })}, </span>{format.dateTime(start, { timeStyle: 'short' })}
      </time>
      {event.language && <span className="inline-flex items-center gap-1.5"><Flag code={event.language} /> {languages(event.language)}</span>}
    </p>
  );
}

export function EventPeople({ event, className = '' }: { event: DaisuEvent; className?: string }) {
  const t = useTranslations('EventsPage');
  return (
    <div className={`space-y-1 text-sm ${className}`}>
      {event.host_name && <p className="flex items-center gap-2"><UserIcon size={15} className="flex-shrink-0" /> <span className="truncate">{event.host_name}</span></p>}
      <p className="flex items-center gap-2">
        <UsersIcon size={15} className="flex-shrink-0" /> {t('people', { count: event.attendee_count })}{event.max_attendees ? ` / ${event.max_attendees}` : ''}
        {isFull(event) && <strong>{t('full')}</strong>}
      </p>
    </div>
  );
}

const TONES: Record<EventType, string> = {
  session: 'tone-primary', workshop: 'tone-info', challenge: 'tone-warning', meetup: 'tone-success', ama: 'tone-danger',
};

export function EventTags({ event }: { event: DaisuEvent }) {
  const t = useTranslations('EventsPage');
  return (
    <p className="flex items-center gap-1.5 flex-wrap">
      <span className={`tag ${TONES[event.type]}`}>{t(`types.${event.type}`)}</span>
      {event.level && <span className="tag">{event.level}</span>}
      {event.weekly && <span className="tag tone-warning"><RepeatIcon size={12} /> {t('weekly')}</span>}
      {event.is_hosting ? <span className="tag tone-primary"><LightningIcon size={12} /> {t('hosting')}</span>
        : event.is_registered && <span className="tag tone-success"><CheckCircleIcon size={12} /> {t('registered')}</span>}
    </p>
  );
}
