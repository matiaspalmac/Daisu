/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarIcon, CaretRightIcon, CheckCircleIcon, CircleNotchIcon,
  LightningIcon, LockIcon, MagnifyingGlassIcon, PlusIcon,
  RepeatIcon, TrashIcon, UserIcon, UsersIcon,
} from '@phosphor-icons/react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import Avatar from '@/components/ui/avatar';
import Modal from '@/components/ui/modal';
import { Link } from '@/i18n/routing';
import { apiFetch } from '@/lib/api/client';
import { useApi } from '@/lib/hooks/use-api';
import { useSession } from '@/lib/session';
import { toast } from '@/lib/toast';
import type { ChatRoom } from '@/lib/types/chat';
import Image from 'next/image';

/* ─── Types ─────────────────────────────────────────────── */
type EventType = 'session' | 'workshop' | 'challenge' | 'meetup' | 'ama';
type Language  = 'es' | 'en' | 'pt';
type Level     = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

interface DaisuEvent {
  id: number;
  title: string;
  description: string;
  type: EventType;
  language: Language;
  level: Level;
  starts_at: string;
  ends_at: string | null;
  max_attendees: number | null;
  attendee_count: number;
  weekly: boolean;
  room_id: number | null;
  host_user_id: number;
  host_name?: string;
  host_image?: string;
  is_registered: boolean;
  is_hosting: boolean;
}

type Tab = 'upcoming' | 'my' | 'create';

/* ─── Constants ─────────────────────────────────────────── */
const EVENT_TYPES: EventType[] = ['session', 'workshop', 'challenge', 'meetup', 'ama'];
const LANGUAGES: Language[]    = ['es', 'en', 'pt'];
const LEVELS: Level[]          = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const TYPE_COLORS: Record<EventType, string> = {
  session:   '#6C4DE6',
  workshop:  '#3b82f6',
  challenge: '#f59e0b',
  meetup:    '#10b981',
  ama:       '#ef4444',
};

const LANG_FLAGS: Record<Language, string> = { es: '🇪🇸', en: '🇬🇧', pt: '🇧🇷' };

const LEVEL_COLORS: Record<Level, { bg: string; text: string }> = {
  A1: { bg: '#fca5a520', text: '#ef4444' },
  A2: { bg: '#fb923c20', text: '#f97316' },
  B1: { bg: '#fbbf2420', text: '#f59e0b' },
  B2: { bg: '#34d39920', text: '#10b981' },
  C1: { bg: '#60a5fa20', text: '#3b82f6' },
  C2: { bg: '#a78bfa20', text: '#8b5cf6' },
};

/* ─── Helpers ────────────────────────────────────────────── */
function useDate() {
  const format = useFormatter();
  return (iso: string | null) => (iso ? format.dateTime(new Date(iso), { dateStyle: 'medium', timeStyle: 'short' }) : '—');
}

/* ─── Sub-components ─────────────────────────────────────── */
function EventCard({
  event, onSelect, onRegister, onUnregister, onDelete, isHost, isAdmin,
  t,
}: {
  event: DaisuEvent;
  onSelect: (e: DaisuEvent) => void;
  onRegister: (id: number) => void;
  onUnregister: (id: number) => void;
  onDelete?: (id: number) => void;
  isHost: boolean;
  isAdmin: boolean;
  t: any;
}) {
  const full    = Boolean(event.max_attendees) && event.attendee_count >= event.max_attendees!;
  const typeColor = TYPE_COLORS[event.type] || '#3b82f6';
  const locale = useLocale();
  const fmt = useDate();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="rounded-2xl overflow-hidden cursor-pointer transition-all duration-200"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
      }}
      onClick={() => onSelect(event)}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 24px var(--shadow)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'none';
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
      }}
    >
      <div className="p-4 flex gap-4">
        <div className="w-16 h-20 flex-shrink-0 rounded-2xl flex flex-col items-center justify-center uppercase" style={{ background: 'var(--primary-light)', color: 'var(--text)' }}>
          <span className="text-xs font-semibold">{new Date(event.starts_at).toLocaleDateString(locale, { month: 'short' })}</span>
          <span className="text-2xl font-extrabold leading-none" style={{ fontFamily: 'var(--font-display)' }}>{new Date(event.starts_at).getDate()}</span>
          <span className="text-xs">{new Date(event.starts_at).toLocaleDateString(locale, { weekday: 'short' })}</span>
        </div>
        <div className="flex-1 min-w-0">
        {/* badges row */}
        <div className="flex items-center gap-1.5 flex-wrap mb-2">
          <span
            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
            style={{ background: `${typeColor}20`, color: typeColor }}
          >
            {t(`types.${event.type}`)}
          </span>
          <span className="text-sm">{LANG_FLAGS[event.language]}</span>
          {event.level && (
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
              style={{
                background: LEVEL_COLORS[event.level]?.bg ?? '#eee',
                color: LEVEL_COLORS[event.level]?.text ?? '#666',
              }}
            >
              {event.level}
            </span>
          )}
          {event.weekly && (
            <span
              className="flex items-center gap-0.5 text-[10px] px-2 py-0.5 rounded-full font-bold"
              style={{ background: '#f59e0b20', color: '#f59e0b' }}
            >
              <RepeatIcon size={9} /> {t('weekly')}
            </span>
          )}
          {event.is_registered && !event.is_hosting && (
            <span
              className="flex items-center gap-0.5 text-[10px] px-2 py-0.5 rounded-full font-bold"
              style={{ background: '#10b98120', color: '#10b981' }}
            >
              <CheckCircleIcon size={9} /> {t('registered')}
            </span>
          )}
          {event.is_hosting && (
            <span
              className="flex items-center gap-0.5 text-[10px] px-2 py-0.5 rounded-full font-bold"
              style={{ background: '#8b5cf620', color: '#8b5cf6' }}
            >
              <LightningIcon size={9} /> {t('hosting')}
            </span>
          )}
        </div>

        {/* title */}
        <h3 className="font-bold text-base leading-snug mb-2" style={{ color: 'var(--text)' }}>
          {event.title}
        </h3>

        {/* meta */}
        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text3)' }}>
            <CalendarIcon size={11} />
            <span>{fmt(event.starts_at)}</span>
          </div>
          {event.host_name && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text3)' }}>
              <UserIcon size={11} />
              <span>{event.host_name}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text3)' }}>
            <UsersIcon size={11} />
            <span>
              {event.attendee_count}
              {event.max_attendees ? ` / ${event.max_attendees}` : ''}
              {full && (
                <span className="ml-1 text-[#ef4444] font-semibold">{t('full')}</span>
              )}
            </span>
          </div>
        </div>

        {/* action row */}
        <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid var(--border)' }}>
          <button
            className="text-[11px] font-medium flex items-center gap-1"
            style={{ color: 'var(--primary-text)' }}
            onClick={e => { e.stopPropagation(); onSelect(event); }}
          >
            {t('viewDetails')} <CaretRightIcon size={12} />
          </button>

          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
            {(isHost || isAdmin) && onDelete && (
              <button
                onClick={() => onDelete(event.id)}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: '#ef4444', background: '#ef444415' }}
                title={t('cancel')}
              >
                <TrashIcon size={13} />
              </button>
            )}

            {!isHost && !event.is_registered && !full && (
              <button
                onClick={() => onRegister(event.id)}
                className="text-[11px] px-3 py-1.5 rounded-lg font-semibold text-white transition-colors"
                style={{ background: 'var(--primary)' }}
              >
                {t('register')}
              </button>
            )}
            {!isHost && event.is_registered && (
              <button
                onClick={() => onUnregister(event.id)}
                className="text-[11px] px-3 py-1.5 rounded-lg font-semibold transition-colors"
                style={{ background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)' }}
              >
                {t('unregister')}
              </button>
            )}
          </div>
        </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Detail Modal ───────────────────────────────────────── */
function EventDetail({
  event, onClose, onRegister, onUnregister, t,
}: {
  event: DaisuEvent;
  onClose: () => void;
  onRegister: (id: number) => void;
  onUnregister: (id: number) => void;
  t: any;
}) {
  const full    = Boolean(event.max_attendees) && event.attendee_count >= event.max_attendees!;
  const isHost  = event.is_hosting;
  const fmt = useDate();
  const { data: attendees = [] } = useApi<Array<{ user_id: number; name: string; image: string }>>(`/api/events/${event.id}/attendees`);
  const typeColor = TYPE_COLORS[event.type] || '#3b82f6';

  return (
    <Modal title={event.title} closeLabel={t('close')} onClose={onClose} className="max-w-lg">
            <div className="flex items-center gap-2 flex-wrap mb-4">
              <span
                className="text-[11px] px-2.5 py-1 rounded-full font-bold"
                style={{ background: `${typeColor}20`, color: typeColor }}
              >
                {t(`types.${event.type}`)}
              </span>
              <span className="text-lg">{LANG_FLAGS[event.language]}</span>
              {event.level && (
                <span
                  className="text-[11px] px-2.5 py-1 rounded-full font-semibold"
                  style={{
                    background: LEVEL_COLORS[event.level]?.bg ?? '#eee',
                    color: LEVEL_COLORS[event.level]?.text ?? '#666',
                  }}
                >
                  {event.level}
                </span>
              )}
              {event.weekly && (
                <span
                  className="flex items-center gap-0.5 text-[11px] px-2.5 py-1 rounded-full font-bold"
                  style={{ background: '#f59e0b20', color: '#f59e0b' }}
                >
                  <RepeatIcon size={11} /> {t('weekly')}
                </span>
              )}
            </div>
          <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text2)' }}>{event.description}</p>

          {/* meta grid */}
          <div
            className="grid grid-cols-2 gap-3 p-3 rounded-xl mb-4"
            style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}
          >
            <div>
              <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'var(--text3)' }}>{t('detail.starts')}</p>
              <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{fmt(event.starts_at)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'var(--text3)' }}>{t('detail.ends')}</p>
              <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{fmt(event.ends_at)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'var(--text3)' }}>{t('detail.host')}</p>
              <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>{event.host_name || '—'}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'var(--text3)' }}>{t('detail.attendees')}</p>
              <p className="text-xs font-medium" style={{ color: 'var(--text)' }}>
                {event.attendee_count}{event.max_attendees ? ` / ${event.max_attendees}` : ''}
              </p>
            </div>
          </div>

          {/* attendee list */}
          {attendees.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text2)' }}>{t('detail.attendeeList')}</p>
              <div className="flex flex-wrap gap-1.5">
                {attendees.map(a => (
                  <div
                    key={a.user_id}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px]"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  >
                    <Avatar name={a.name} image={a.image} size={16} />
                    {a.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* action */}
          <div className="flex justify-end gap-2">
            {event.room_id && (
              <Link href={`/chat?room=${event.room_id}`} className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--primary-light)] text-[var(--primary-text)]">{t('enterRoom')}</Link>
            )}
            {!isHost && !event.is_registered && !full && (
              <button
                onClick={() => { onRegister(event.id); onClose(); }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors"
                style={{ background: 'var(--primary)' }}
              >
                {t('register')}
              </button>
            )}
            {!isHost && event.is_registered && (
              <button
                onClick={() => { onUnregister(event.id); onClose(); }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                style={{ background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)' }}
              >
                {t('unregister')}
              </button>
            )}
            {full && !event.is_registered && (
              <span
                className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: '#ef444420', color: '#ef4444' }}
              >
                {t('full')}
              </span>
            )}
          </div>
    </Modal>
  );
}

/* ─── Create Form ────────────────────────────────────────── */
function CreateForm({ onCreated, t }: { onCreated: () => void; t: any }) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const { data: rooms = [] } = useApi<ChatRoom[]>('/api/rooms');
  const [form, setForm] = useState({
    title: '', description: '', type: 'session' as EventType,
    language: 'es' as Language, level: 'B1' as Level,
    starts_at: '', ends_at: '', max_attendees: '',
    weekly: false, room_id: '',
  });

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.starts_at || !form.ends_at) {
      setError(t('create.errorRequired'));
      return;
    }
    if (form.ends_at <= form.starts_at) {
      setError(t('create.errorDates'));
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch('/api/events', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          type: form.type,
          language: form.language,
          level: form.level,
          starts_at: new Date(form.starts_at).toISOString(),
          ends_at: new Date(form.ends_at).toISOString(),
          max_attendees: form.max_attendees ? parseInt(form.max_attendees) : undefined,
          weekly: form.weekly,
          time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          room_id: form.room_id ? Number(form.room_id) : undefined,
        }),
      });
      if (!res.ok) throw new Error();
      onCreated();
    } catch {
      setError(t('create.errorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    color: 'var(--text)',
    borderRadius: '0.75rem',
    padding: '0.5rem 0.75rem',
    fontSize: '0.875rem',
    outline: 'none',
    width: '100%',
  };

  const labelStyle = { color: 'var(--text2)', fontSize: '0.75rem', fontWeight: 600, display: 'block', marginBottom: '0.25rem' } as const;

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="rounded-2xl p-6 space-y-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>{t('create.title')}</h2>

      {error && (
        <p className="text-sm px-3 py-2 rounded-xl" style={{ background: '#ef444420', color: '#ef4444' }}>{error}</p>
      )}

      <div>
        <label style={labelStyle}>{t('create.titleLabel')}</label>
        <input style={inputStyle} value={form.title} onChange={e => set('title', e.target.value)} placeholder={t('create.titlePlaceholder')} />
      </div>

      <div>
        <label style={labelStyle}>{t('create.descLabel')}</label>
        <textarea
          rows={3}
          style={{ ...inputStyle, resize: 'vertical' }}
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder={t('create.descPlaceholder')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label style={labelStyle}>{t('create.typeLabel')}</label>
          <select style={inputStyle} value={form.type} onChange={e => set('type', e.target.value)}>
            {EVENT_TYPES.map(tp => (
              <option key={tp} value={tp}>{t(`types.${tp}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>{t('create.langLabel')}</label>
          <select style={inputStyle} value={form.language} onChange={e => set('language', e.target.value)}>
            {LANGUAGES.map(l => (
              <option key={l} value={l}>{LANG_FLAGS[l]} {l.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label style={labelStyle}>{t('create.levelLabel')}</label>
          <select style={inputStyle} value={form.level} onChange={e => set('level', e.target.value)}>
            {LEVELS.map(lv => <option key={lv} value={lv}>{lv}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>{t('create.maxAttendeesLabel')}</label>
          <input
            style={inputStyle}
            type="number"
            min="1"
            value={form.max_attendees}
            onChange={e => set('max_attendees', e.target.value)}
            placeholder={t('create.maxAttendeesPlaceholder')}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label style={labelStyle}>{t('create.startsLabel')}</label>
          <input style={inputStyle} type="datetime-local" value={form.starts_at} onChange={e => set('starts_at', e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>{t('create.endsLabel')}</label>
          <input style={inputStyle} type="datetime-local" value={form.ends_at} onChange={e => set('ends_at', e.target.value)} />
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="event-room">{t('create.roomLabel')}</label>
        <select id="event-room" style={inputStyle} value={form.room_id} onChange={e => set('room_id', e.target.value)}>
          <option value="">{t('create.noRoom')}</option>
          {rooms.filter(r => r.type === 'public').map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.weekly}
          onChange={e => set('weekly', e.target.checked)}
          className="w-4 h-4 rounded"
        />
        <span className="text-sm" style={{ color: 'var(--text2)' }}>{t('create.weeklyLabel')}</span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-opacity"
        style={{ background: 'var(--primary)', opacity: loading ? 0.7 : 1 }}
      >
        {loading ? <CircleNotchIcon size={16} className="animate-spin" /> : <PlusIcon size={16} />}
        {loading ? t('create.creating') : t('create.submit')}
      </button>
    </motion.form>
  );
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function EventsClient() {
  const t = useTranslations('EventsPage');
  const fmt = useDate();
  const { data: session } = useSession();

  const isAdmin  = !!session?.user.isAdmin;

  const [tab,       setTab]       = useState<Tab>('upcoming');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search,    setSearch]    = useState('');
  const [filterLang, setFilterLang] = useState<Language | 'all'>('all');
  const [filterType, setFilterType] = useState<EventType | 'all'>('all');

  const params = new URLSearchParams({ ...(filterLang !== 'all' && { language: filterLang }), ...(filterType !== 'all' && { type: filterType }) });
  const upcoming = useApi<DaisuEvent[]>(`/api/events?${params}`);
  const mine     = useApi<DaisuEvent[]>('/api/events/my');
  const { data, error } = tab === 'my' ? mine : upcoming;
  const loading  = !data && !error;
  const source   = data ?? [];
  const selected = source.find(ev => ev.id === selectedId);

  const act = async (id: number, action: string, method = 'POST') => {
    const res = await apiFetch(`/api/events/${id}${action}`, { method }).catch(() => null);
    if (!res?.ok) toast.error(t('error'));
    upcoming.reload();
    mine.reload();
  };
  const openDetail       = (ev: DaisuEvent) => setSelectedId(ev.id);
  const handleRegister   = (id: number) => act(id, '/register');
  const handleUnregister = (id: number) => act(id, '/unregister');
  const handleDelete     = (id: number) => { if (window.confirm(t('deleteConfirm'))) act(id, '', 'DELETE'); };

  const visible = source.filter(ev => {
    const matchSearch = !search.trim() || ev.title.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  const featured = visible[0];

  const fade = (i = 0) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.04, duration: 0.3 },
  });

  /* ─── Render ─────────────────────────────────────────────── */
  return (
    <div className="min-h-screen py-8 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div {...fade()} className="mb-6">
          <h1 className="text-4xl font-extrabold mb-1" style={{ color: 'var(--text)' }}>
            {t('title')}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text3)' }}>{t('subtitle')}</p>
        </motion.div>

        {/* Tabs */}
        <motion.div {...fade(0.04)} className="flex gap-2 mb-6 flex-wrap">
          {(['upcoming', 'my', 'create'] as Tab[]).map(tb => (
            <button
              key={tb}
              onClick={() => setTab(tb)}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={{
                background: tab === tb ? 'var(--primary)' : 'var(--surface)',
                color: tab === tb ? '#fff' : 'var(--text2)',
                border: `1px solid ${tab === tb ? 'var(--primary)' : 'var(--border)'}`,
              }}
            >
              {t(`tabs.${tb}`)}
            </button>
          ))}
        </motion.div>

        {/* Create tab */}
        {tab === 'create' && session?.user && (
          <CreateForm onCreated={() => { setTab('upcoming'); upcoming.reload(); mine.reload(); }} t={t} />
        )}
        {tab === 'create' && !session?.user && (
          <div className="text-center py-16" style={{ color: 'var(--text3)' }}>
            <LockIcon size={32} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">{t('loginRequired')}</p>
          </div>
        )}

        {/* Upcoming / My tabs */}
        {tab !== 'create' && (
          <>
            {/* Filters */}
            <motion.div {...fade(0.06)} className="flex gap-2 flex-wrap mb-5">
              {/* Search */}
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm flex-1 min-w-[180px]"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <MagnifyingGlassIcon size={14} style={{ color: 'var(--text3)' }} />
                <input
                  className="!bg-transparent outline-none flex-1 min-w-0 text-sm"
                  style={{ color: 'var(--text)' }}
                  placeholder={t('searchPlaceholder')}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {/* Language filter (only on upcoming) */}
              {tab === 'upcoming' && (
                <>
                  {(['all', ...LANGUAGES] as const).map(l => (
                    <button
                      key={l}
                      onClick={() => setFilterLang(l)}
                      className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                      style={{
                        background: filterLang === l ? 'var(--primary)' : 'var(--surface)',
                        color: filterLang === l ? '#fff' : 'var(--text2)',
                        border: `1px solid ${filterLang === l ? 'var(--primary)' : 'var(--border)'}`,
                      }}
                    >
                      {l === 'all' ? t('filters.allLangs') : `${LANG_FLAGS[l as Language]} ${l.toUpperCase()}`}
                    </button>
                  ))}

                  <div className="w-px" style={{ background: 'var(--border)' }} />

                  {(['all', ...EVENT_TYPES] as const).map(tp => (
                    <button
                      key={tp}
                      onClick={() => setFilterType(tp)}
                      className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                      style={{
                        background: filterType === tp
                          ? (tp === 'all' ? 'var(--surface2)' : TYPE_COLORS[tp as EventType])
                          : 'var(--surface)',
                        color: filterType === tp ? (tp === 'all' ? 'var(--text)' : '#fff') : 'var(--text2)',
                        border: `1px solid ${filterType === tp ? (tp === 'all' ? 'var(--border)' : TYPE_COLORS[tp as EventType]) : 'var(--border)'}`,
                      }}
                    >
                      {tp === 'all' ? t('filters.allTypes') : t(`types.${tp}`)}
                    </button>
                  ))}
                </>
              )}
            </motion.div>

            {/* Next event */}
            {tab === 'upcoming' && !loading && featured && (
              <motion.button {...fade(0.08)} onClick={() => openDetail(featured)} className="relative w-full overflow-hidden rounded-3xl p-6 sm:p-8 mb-6 text-left text-white bg-[#6C4DE6]">
                <svg aria-hidden="true" viewBox="0 0 900 260" preserveAspectRatio="xMaxYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" fill="none">
                  <path d="M520 300C560 180 640 220 700 140S640 20 610 90 760 200 940 40" stroke="#FF6B00" strokeWidth="30" strokeLinecap="round" />
                </svg>
                <Image src="/brand/hello.webp" alt="" width={280} height={122} className="hidden md:block absolute right-10 top-6 w-44 h-auto rotate-6" />
                <Image src="/brand/flower.webp" alt="" width={160} height={166} className="hidden md:block absolute right-56 bottom-5 w-20 h-auto -rotate-6" />
                <span className="relative block md:max-w-[55%]">
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-white text-[#130F54] mb-3">{t(`types.${featured.type}`)}</span>
                  <span className="block text-3xl sm:text-4xl font-extrabold leading-tight mb-2" style={{ fontFamily: 'var(--font-display)' }}>{featured.title}</span>
                  <span className="block text-sm mb-5">{fmt(featured.starts_at)}</span>
                  <span className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#130F54]">{t('viewDetails')}</span>
                </span>
              </motion.button>
            )}

            {/* Grid */}
            {loading ? (
              <div className="flex justify-center py-20">
                <CircleNotchIcon size={32} className="animate-spin" style={{ color: 'var(--primary-text)' }} />
              </div>
            ) : visible.length === 0 ? (
              <motion.div {...fade(0.1)} className="text-center py-20">
                <Image src="/brand/empty-events.webp" alt="" width={400} height={400} className="w-44 h-auto mx-auto" />
                <p className="text-sm" style={{ color: 'var(--text3)' }}>
                  {tab === 'my' ? t('emptyMy') : t('empty')}
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {visible.map(ev => (
                    <EventCard
                      key={ev.id}
                      event={ev}
                      onSelect={openDetail}
                      onRegister={handleRegister}
                      onUnregister={handleUnregister}
                      onDelete={isAdmin || ev.is_hosting ? handleDelete : undefined}
                      isHost={ev.is_hosting}
                      isAdmin={isAdmin}
                      t={t}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
        {selected && (
          <EventDetail
            event={selected}
            onClose={() => setSelectedId(null)}
            onRegister={handleRegister}
            onUnregister={handleUnregister}
            t={t}
          />
        )}
    </div>
  );
}
