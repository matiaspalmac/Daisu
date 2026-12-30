'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CalendarIcon, CircleNotchIcon, MagnifyingGlassIcon, UserIcon, UsersIcon } from '@phosphor-icons/react';
import { useLocale, useTranslations } from 'next-intl';
import { ask } from '@/components/ui/ask';
import Flag, { LANGUAGES, type Language } from '@/components/ui/flag';
import { Tab, TabPanel, Tabs } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api/client';
import { useApi } from '@/lib/hooks/use-api';
import { useSession } from '@/lib/session';
import { toast } from '@/lib/toast';
import CreateForm from './CreateForm';
import EventDetail from './EventDetail';
import { EVENT_TYPES, EventTags, isFull, useDate, type DaisuEvent, type EventType } from './shared';

const TABS = ['upcoming', 'my', 'create'] as const;

export default function EventsClient() {
  const t = useTranslations('EventsPage');
  const languages = useTranslations('Languages');
  const date = useDate();
  const isAdmin = !!useSession().data?.user.isAdmin;

  const [tab, setTab] = useState<(typeof TABS)[number]>('upcoming');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState<Language | ''>('');
  const [type, setType] = useState<EventType | ''>('');

  const params = new URLSearchParams({ ...(language && { language }), ...(type && { type }) });
  const upcoming = useApi<DaisuEvent[]>(`/api/events?${params}`);
  const mine = useApi<DaisuEvent[]>('/api/events/my');
  const { data, error, reload } = tab === 'my' ? mine : upcoming;
  const visible = data?.filter(event => event.title.toLowerCase().includes(search.trim().toLowerCase()));
  const selected = data?.find(event => event.id === selectedId);
  const featured = tab === 'upcoming' ? visible?.[0] : undefined;

  const refresh = () => { upcoming.reload(); mine.reload(); };
  const act = async (id: number, action: string, done: string, method = 'POST') => {
    const res = await apiFetch(`/api/events/${id}${action}`, { method }).catch(() => null);
    if (res?.ok) toast.success(done);
    else toast.error(t('error'));
    refresh();
  };
  const cancel = async (event: DaisuEvent) => {
    if (!await ask({ title: t('cancel'), text: t(event.weekly ? 'cancelWeekly' : 'deleteConfirm'), action: t('cancel'), danger: true })) return;
    setSelectedId(null);
    act(event.id, '', t('cancelled'), 'DELETE');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-extrabold mb-1">{t('title')}</h1>
      <p className="text-[var(--text2)] mb-6">{t('subtitle')}</p>

      <Tabs label={t('title')} className="mb-6">
        {TABS.map(name => <Tab key={name} name={name} selected={tab === name} onSelect={() => setTab(name)}>{t(`tabs.${name}`)}</Tab>)}
      </Tabs>

      <TabPanel name={tab}>
        {tab === 'create' ? <CreateForm onCreated={() => { setTab('my'); refresh(); toast.success(t('created')); }} /> : <>
          <div className="space-y-3 mb-6">
            <label className="relative block">
              <MagnifyingGlassIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} className="input pl-10 bg-[var(--surface)]" />
            </label>
            {tab === 'upcoming' && <>
              <div role="group" aria-label={t('create.langLabel')} className="flex flex-wrap gap-2">
                <button onClick={() => setLanguage('')} aria-pressed={!language} className="chip">{t('filters.allLangs')}</button>
                {LANGUAGES.map(l => <button key={l} onClick={() => setLanguage(l)} aria-pressed={language === l} className="chip"><Flag code={l} /> {languages(l)}</button>)}
              </div>
              <div role="group" aria-label={t('create.typeLabel')} className="flex flex-wrap gap-2">
                <button onClick={() => setType('')} aria-pressed={!type} className="chip">{t('filters.allTypes')}</button>
                {EVENT_TYPES.map(name => <button key={name} onClick={() => setType(name)} aria-pressed={type === name} className="chip">{t(`types.${name}`)}</button>)}
              </div>
            </>}
          </div>

          {featured && (
            <section className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-6 text-white bg-[#6C4DE6]">
              <svg aria-hidden="true" viewBox="0 0 900 260" preserveAspectRatio="xMaxYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" fill="none">
                <path d="M520 300C560 180 640 220 700 140S640 20 610 90 760 200 940 40" stroke="#FF6B00" strokeWidth="30" strokeLinecap="round" />
              </svg>
              <Image src="/brand/stickers/hello.webp" alt="" width={491} height={234} sizes="208px" className="hidden md:block absolute right-10 top-6 w-44 h-auto rotate-6" />
              <Image src="/brand/stickers/flower.webp" alt="" width={406} height={399} sizes="208px" className="hidden md:block absolute right-56 bottom-5 w-20 h-auto -rotate-6" />
              <div className="relative md:max-w-[55%]">
                <p className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-white text-[#130F54] mb-3">{t(`types.${featured.type}`)}</p>
                <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-2 break-words">{featured.title}</h2>
                <p className="text-sm mb-5">{date(featured.starts_at)}</p>
                <button onClick={() => setSelectedId(featured.id)} className="btn bg-white text-[#130F54] hover:bg-[#EEE9FF]">{t('viewDetails')}</button>
              </div>
            </section>
          )}

          {error && !data ? (
            <p role="alert" className="py-16 text-center text-[var(--text2)]">{t('loadError')} <button onClick={reload} className="font-semibold underline text-[var(--primary-text)]">{t('retry')}</button></p>
          ) : !visible ? (
            <div role="status" aria-label={t('loading')} className="flex justify-center py-20"><CircleNotchIcon size={32} className="animate-spin text-[var(--primary-text)]" /></div>
          ) : visible.length === 0 ? (
            <div className="text-center py-10">
              <Image src="/brand/empty-events.webp" alt="" width={400} height={400} className="w-44 h-auto mx-auto" />
              <p className="mb-4 text-[var(--text2)]">{t(search || (tab === 'upcoming' && (language || type)) ? 'emptySearch' : tab === 'my' ? 'emptyMy' : 'empty')}</p>
              <button onClick={() => setTab(tab === 'my' ? 'upcoming' : 'create')} className="btn btn-primary">{t(tab === 'my' ? 'tabs.upcoming' : 'tabs.create')}</button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visible.map(event => (
                <EventCard key={event.id} event={event} onOpen={() => setSelectedId(event.id)}
                  onRegister={() => act(event.id, '/register', t('joined'))} />
              ))}
            </ul>
          )}
        </>}
      </TabPanel>

      {selected && (
        <EventDetail event={selected} onClose={() => setSelectedId(null)}
          onRegister={() => { act(selected.id, '/register', t('joined')); setSelectedId(null); }}
          onUnregister={() => { act(selected.id, '/unregister', t('left')); setSelectedId(null); }}
          onCancel={selected.is_hosting || isAdmin ? () => cancel(selected) : undefined} />
      )}
    </div>
  );
}

function EventCard({ event, onOpen, onRegister }: { event: DaisuEvent; onOpen: () => void; onRegister: () => void }) {
  const t = useTranslations('EventsPage');
  const locale = useLocale();
  const date = useDate();
  const start = new Date(event.starts_at);
  const full = isFull(event);

  return (
    <li className="rise panel p-4 flex flex-col gap-3 transition-shadow hover:shadow-[0_6px_24px_var(--shadow)]">
      <div className="flex gap-3">
        <p aria-hidden="true" className="w-16 h-20 flex-shrink-0 rounded-2xl flex flex-col items-center justify-center uppercase text-xs font-semibold bg-[var(--primary-light)]">
          {start.toLocaleDateString(locale, { month: 'short' })}
          <span className="text-2xl font-extrabold leading-none" style={{ fontFamily: 'var(--font-display)' }}>{start.getDate()}</span>
          {start.toLocaleDateString(locale, { weekday: 'short' })}
        </p>
        <div className="min-w-0">
          <h3 className="font-bold leading-snug mb-1.5 break-words">{event.title}</h3>
          <EventTags event={event} />
        </div>
      </div>
      <div className="space-y-1 text-sm text-[var(--text2)]">
        <p className="flex items-center gap-2"><CalendarIcon size={15} className="flex-shrink-0" /> {date(event.starts_at)}</p>
        {event.host_name && <p className="flex items-center gap-2"><UserIcon size={15} className="flex-shrink-0" /> <span className="truncate">{event.host_name}</span></p>}
        <p className="flex items-center gap-2">
          <UsersIcon size={15} className="flex-shrink-0" /> {t('people', { count: event.attendee_count })}{event.max_attendees ? ` / ${event.max_attendees}` : ''}
          {full && <span className="font-semibold text-[var(--danger)]">{t('full')}</span>}
        </p>
      </div>
      <div className="mt-auto flex gap-2">
        <button onClick={onOpen} aria-label={`${t('viewDetails')}: ${event.title}`} className="btn btn-quiet flex-1">{t('viewDetails')}</button>
        {!event.is_hosting && !event.is_registered && !full && <button onClick={onRegister} aria-label={`${t('register')}: ${event.title}`} className="btn btn-primary flex-1">{t('register')}</button>}
      </div>
    </li>
  );
}
