import { ArrowsClockwiseIcon, TrashIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import Avatar from '@/components/ui/avatar';
import Modal from '@/components/ui/modal';
import { Link } from '@/i18n/routing';
import { useApi } from '@/lib/hooks/use-api';
import { EventTags, isFull, useDate, type DaisuEvent } from './shared';

interface EventDetailProps {
  event: DaisuEvent;
  onClose: () => void;
  onRegister: () => void;
  onUnregister: () => void;
  onCancel?: () => void;
}

export default function EventDetail({ event, onClose, onRegister, onUnregister, onCancel }: EventDetailProps) {
  const t = useTranslations('EventsPage');
  const languages = useTranslations('Languages');
  const date = useDate();
  const { data: attendees = [] } = useApi<Array<{ user_id: number; name: string; image: string }>>(`/api/events/${event.id}/attendees`);
  const full = isFull(event);

  const facts = [
    [t('create.langLabel'), event.language ? languages(event.language) : '—'],
    [t('detail.starts'), date(event.starts_at)],
    [t('detail.ends'), date(event.ends_at)],
    [t('detail.host'), event.host_name || '—'],
    [t('detail.attendees'), `${event.attendee_count}${event.max_attendees ? ` / ${event.max_attendees}` : ''}`],
  ];

  return (
    <Modal title={event.title} closeLabel={t('close')} onClose={onClose} className="max-w-lg">
      <div className="space-y-4">
        <EventTags event={event} />
        {event.description && <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[var(--text2)]">{event.description}</p>}

        <dl className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[var(--surface2)]">
          {facts.map(([name, value]) => (
            <div key={name} className="min-w-0">
              <dt className="text-xs text-[var(--text2)]">{name}</dt>
              <dd className="text-sm font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>

        {(event.topic || event.questions.length > 0 || event.switch_halfway) && (
          <section className="p-4 rounded-xl space-y-2 bg-[var(--primary-light)]">
            <h3 className="text-sm font-bold">{t('script.title')}</h3>
            {event.topic && <p className="text-sm break-words">{event.topic}</p>}
            {event.questions.length > 0 && <ol className="list-decimal pl-5 space-y-1 text-sm">{event.questions.map(q => <li key={q} className="break-words">{q}</li>)}</ol>}
            {event.switch_halfway && <p className="flex items-center gap-2 text-sm"><ArrowsClockwiseIcon size={16} className="flex-shrink-0" /> {t('script.switch')}</p>}
          </section>
        )}

        {attendees.length > 0 && (
          <section>
            <h3 className="text-sm font-bold mb-2">{t('detail.attendeeList')}</h3>
            <ul className="flex flex-wrap gap-1.5">
              {attendees.map(a => (
                <li key={a.user_id} className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs bg-[var(--surface2)]"><Avatar id={a.user_id} name={a.name} image={a.image} size={20} /> {a.name}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {onCancel && <button onClick={onCancel} className="btn btn-quiet text-[var(--danger)] mr-auto"><TrashIcon size={16} /> {t('cancel')}</button>}
          {!event.is_hosting && event.is_registered && <button onClick={onUnregister} className="btn btn-quiet">{t('unregister')}</button>}
          {event.room_id && <Link href={`/chat?room=${event.room_id}`} className="btn btn-soft">{t('enterRoom')}</Link>}
          {!event.is_hosting && !event.is_registered && (full ? <span className="tag tone-danger">{t('full')}</span> : <button onClick={onRegister} className="btn btn-primary">{t('register')}</button>)}
        </div>
      </div>
    </Modal>
  );
}
