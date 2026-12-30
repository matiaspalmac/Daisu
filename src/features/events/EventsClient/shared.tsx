import { CheckCircleIcon, LightningIcon, RepeatIcon } from '@phosphor-icons/react';
import { useFormatter, useTranslations } from 'next-intl';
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

const TONES: Record<EventType, string> = {
  session: 'tone-primary', workshop: 'tone-info', challenge: 'tone-warning', meetup: 'tone-success', ama: 'tone-danger',
};

export function EventTags({ event }: { event: DaisuEvent }) {
  const t = useTranslations('EventsPage');
  const languages = useTranslations('Languages');
  return (
    <p className="flex items-center gap-1.5 flex-wrap">
      <span className={`tag ${TONES[event.type]}`}>{t(`types.${event.type}`)}</span>
      {event.language && <span className="tag"><Flag code={event.language} size={14} /> {languages(event.language)}</span>}
      {event.level && <span className="tag">{event.level}</span>}
      {event.weekly && <span className="tag tone-warning"><RepeatIcon size={12} /> {t('weekly')}</span>}
      {event.is_hosting ? <span className="tag tone-primary"><LightningIcon size={12} /> {t('hosting')}</span>
        : event.is_registered && <span className="tag tone-success"><CheckCircleIcon size={12} /> {t('registered')}</span>}
    </p>
  );
}
