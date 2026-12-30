'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowLeftIcon, CircleNotchIcon, MagnifyingGlassIcon, PlusIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { ask } from '@/components/ui/ask';
import { LANGUAGES, type Language } from '@/components/ui/flag';
import { Tab, TabPanel, Tabs } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api/client';
import { useApi } from '@/lib/hooks/use-api';
import { useSession } from '@/lib/session';
import { toast } from '@/lib/toast';
import CreateForm from './CreateForm';
import EventDetail from './EventDetail';
import { DateLeaf, EVENT_TYPES, EventPeople, EventTags, EventWhen, isFull, type DaisuEvent, type EventType } from './shared';

const TABS = ['upcoming', 'my'] as const;
const canRegister = (event: DaisuEvent) => !event.is_hosting && !event.is_registered && !isFull(event);

export default function EventsClient() {
  const t = useTranslations('EventsPage');
  const languages = useTranslations('Languages');
  const isAdmin = !!useSession().data?.user.isAdmin;

  const [tab, setTab] = useState<(typeof TABS)[number]>('upcoming');
  const [creating, setCreating] = useState(false);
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
  const rest = visible?.filter(event => event !== featured);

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-4xl font-extrabold mb-1">{t('title')}</h1>
          <p className="text-[var(--text2)]">{t('subtitle')}</p>
        </div>
        <button onClick={() => setCreating(!creating)} className={`btn min-h-12 px-6 flex-shrink-0 self-start sm:self-auto ${creating ? 'btn-quiet' : 'btn-primary'}`}>
          {creating ? <><ArrowLeftIcon size={18} /> {t(`tabs.${tab}`)}</> : <><PlusIcon size={18} /> {t('tabs.create')}</>}
        </button>
      </div>

      {creating ? <CreateForm onCreated={() => { setCreating(false); setTab('my'); refresh(); toast.success(t('created')); }} /> : <>
        <Tabs label={t('title')} className="mb-6">
          {TABS.map(name => <Tab key={name} name={name} selected={tab === name} onSelect={() => setTab(name)}>{t(`tabs.${name}`)}</Tab>)}
        </Tabs>

        <TabPanel name={tab}>
          <div className="flex flex-wrap gap-3 mb-6">
            <label className="relative block flex-1 basis-full sm:basis-0">
              <MagnifyingGlassIcon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} className="input pl-10 bg-[var(--surface)]" />
            </label>
            {tab === 'upcoming' && <>
              <select value={language} onChange={e => setLanguage(e.target.value as Language | '')} aria-label={t('create.langLabel')} className="input filter-select">
                <option value="">{t('filters.allLangs')}</option>
                {LANGUAGES.map(l => <option key={l} value={l}>{languages(l)}</option>)}
              </select>
              <select value={type} onChange={e => setType(e.target.value as EventType | '')} aria-label={t('create.typeLabel')} className="input filter-select">
                <option value="">{t('filters.allTypes')}</option>
                {EVENT_TYPES.map(name => <option key={name} value={name}>{t(`types.${name}`)}</option>)}
              </select>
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
                <div className="flex gap-4 mb-5">
                  <DateLeaf iso={featured.starts_at} className="bg-white text-[#130F54]" />
                  <div className="min-w-0 space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight break-words">{featured.title}</h2>
                    <EventWhen event={featured} />
                    <div className="[&_.tag]:bg-white [&_.tag]:text-[#130F54]"><EventTags event={featured} /></div>
                    <EventPeople event={featured} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {canRegister(featured) && <button onClick={() => act(featured.id, '/register', t('joined'))} aria-label={`${t('register')}: ${featured.title}`} className="btn bg-[#FFC531] text-[#130F54] hover:bg-[#FFD666]">{t('register')}</button>}
                  <button onClick={() => setSelectedId(featured.id)} aria-label={`${t('viewDetails')}: ${featured.title}`} className="btn bg-white text-[#130F54] hover:bg-[#EEE9FF]">{t('viewDetails')}</button>
                </div>
              </div>
            </section>
          )}

          {error && !data ? (
            <p role="alert" className="py-16 text-center text-[var(--text2)]">{t('loadError')} <button onClick={reload} className="font-semibold underline text-[var(--primary-text)]">{t('retry')}</button></p>
          ) : !visible || !rest ? (
            <div role="status" aria-label={t('loading')} className="flex justify-center py-20"><CircleNotchIcon size={32} className="animate-spin text-[var(--primary-text)]" /></div>
          ) : visible.length === 0 ? (
            <div className="text-center py-10">
              <Image src="/brand/empty-events.webp" alt="" width={400} height={400} className="w-44 h-auto mx-auto" />
              <p className="mb-4 text-[var(--text2)]">{t(search || (tab === 'upcoming' && (language || type)) ? 'emptySearch' : tab === 'my' ? 'emptyMy' : 'empty')}</p>
              <button onClick={() => (tab === 'my' ? setTab('upcoming') : setCreating(true))} className="btn btn-primary">{t(tab === 'my' ? 'tabs.upcoming' : 'tabs.create')}</button>
            </div>
          ) : rest.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rest.map(event => (
                <EventCard key={event.id} event={event} onOpen={() => setSelectedId(event.id)}
                  onRegister={() => act(event.id, '/register', t('joined'))} />
              ))}
            </ul>
          )}
        </TabPanel>
      </>}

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

  return (
    <li className="rise panel p-4 flex flex-col gap-3 transition-shadow hover:shadow-[0_6px_24px_var(--shadow)]">
      <div className="flex gap-3">
        <DateLeaf iso={event.starts_at} className="bg-[var(--primary-light)]" />
        <div className="min-w-0">
          <h3 className="font-bold leading-snug mb-1.5 break-words">{event.title}</h3>
          <EventTags event={event} />
        </div>
      </div>
      <EventWhen event={event} />
      <EventPeople event={event} className="text-[var(--text2)]" />
      <div className="mt-auto flex gap-2">
        <button onClick={onOpen} aria-label={`${t('viewDetails')}: ${event.title}`} className="btn btn-quiet flex-1">{t('viewDetails')}</button>
        {canRegister(event) && <button onClick={onRegister} aria-label={`${t('register')}: ${event.title}`} className="btn btn-primary flex-1">{t('register')}</button>}
      </div>
    </li>
  );
}
