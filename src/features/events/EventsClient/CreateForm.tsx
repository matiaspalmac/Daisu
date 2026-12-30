import { useId, useState } from 'react';
import { CircleNotchIcon, PlusIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import Field from '@/components/ui/field';
import { LANGUAGES } from '@/components/ui/flag';
import { apiFetch } from '@/lib/api/client';
import { useApi } from '@/lib/hooks/use-api';
import type { ChatRoom } from '@/lib/types/chat';
import { EVENT_TYPES } from './shared';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function Select({ label, hint, children, ...props }: React.ComponentProps<'select'> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} className="input" aria-describedby={hint && `${id}-help`} {...props}>{children}</select>
      {hint && <p id={`${id}-help`} className="mt-1.5 text-xs text-[var(--text2)]">{hint}</p>}
    </div>
  );
}

export default function CreateForm({ onCreated }: { onCreated: () => void }) {
  const t = useTranslations('EventsPage');
  const languages = useTranslations('Languages');
  const id = useId();
  const { data: rooms = [] } = useApi<ChatRoom[]>('/api/rooms');
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<'errorDates' | 'errorPast' | 'errorGeneric' | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    if (text('ends_at') <= text('starts_at')) return setProblem('errorDates');
    if (new Date(text('starts_at')) <= new Date()) return setProblem('errorPast');
    setLoading(true);
    setProblem(null);
    const res = await apiFetch('/api/events', {
      method: 'POST',
      body: JSON.stringify({
        title: text('title'), description: text('description'), type: text('type'), language: text('language'), level: text('level'),
        starts_at: new Date(text('starts_at')).toISOString(),
        ends_at: new Date(text('ends_at')).toISOString(),
        max_attendees: Number(text('max_attendees')) || undefined,
        weekly: form.has('weekly'),
        time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        room_id: Number(text('room_id')) || undefined,
        topic: text('topic'),
        questions: form.getAll('question').map(q => String(q).trim()).filter(Boolean),
        switch_halfway: form.has('switch_halfway'),
      }),
    }).catch(() => null);
    setLoading(false);
    if (res?.ok) onCreated();
    else setProblem('errorGeneric');
  };

  return (
    <form onSubmit={submit} className="rise panel max-w-2xl mx-auto p-5 sm:p-6 space-y-5">
      <h2 className="text-2xl font-extrabold">{t('create.title')}</h2>
      <Field name="title" label={t('create.titleLabel')} placeholder={t('create.titlePlaceholder')} required maxLength={200} />
      <div>
        <label htmlFor={`${id}-d`} className="label">{t('create.descLabel')}</label>
        <textarea id={`${id}-d`} name="description" rows={3} maxLength={2000} placeholder={t('create.descPlaceholder')} className="input resize-y" />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Select name="type" label={t('create.typeLabel')}>{EVENT_TYPES.map(type => <option key={type} value={type}>{t(`types.${type}`)}</option>)}</Select>
        <Select name="language" label={t('create.langLabel')}>{LANGUAGES.map(l => <option key={l} value={l}>{languages(l)}</option>)}</Select>
        <Select name="level" label={t('create.levelLabel')} defaultValue="B1">{LEVELS.map(l => <option key={l}>{l}</option>)}</Select>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field name="starts_at" type="datetime-local" label={t('create.startsLabel')} required error={problem === 'errorPast' ? t('create.errorPast') : undefined} />
        <Field name="ends_at" type="datetime-local" label={t('create.endsLabel')} required error={problem === 'errorDates' ? t('create.errorDates') : undefined} />
        <Select name="room_id" label={t('create.roomLabel')} hint={t('create.roomHint')}>
          <option value="">{t('create.noRoom')}</option>
          {rooms.filter(r => r.type === 'public').map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </Select>
        <Field name="max_attendees" type="number" min={1} label={t('create.maxAttendeesLabel')} placeholder={t('create.maxAttendeesPlaceholder')} />
      </div>
      <label className="flex items-center gap-2.5 text-sm cursor-pointer"><input type="checkbox" name="weekly" className="w-5 h-5" /> {t('create.weeklyLabel')}</label>

      <fieldset className="p-4 rounded-xl space-y-4 bg-[var(--surface2)] [&_.input]:bg-[var(--surface)]">
        <legend className="float-left w-full mb-1 text-base font-bold">{t('create.scriptTitle')}</legend>
        <p className="clear-both text-sm text-[var(--text2)]">{t('create.scriptHint')}</p>
        <Field name="topic" label={t('create.topicLabel')} placeholder={t('create.topicPlaceholder')} maxLength={200} />
        {[1, 2, 3].map(n => <Field key={n} name="question" label={t('create.questionLabel', { n })} maxLength={200} />)}
        <label className="flex items-center gap-2.5 text-sm cursor-pointer"><input type="checkbox" name="switch_halfway" className="w-5 h-5 flex-shrink-0" /> {t('create.switchLabel')}</label>
      </fieldset>

      {problem === 'errorGeneric' && <p role="alert" className="text-sm font-semibold text-[var(--danger)]">{t('create.errorGeneric')}</p>}
      <button disabled={loading} className="btn btn-primary w-full min-h-12">
        {loading ? <CircleNotchIcon size={16} className="animate-spin" /> : <PlusIcon size={16} />} {t(loading ? 'create.creating' : 'create.submit')}
      </button>
    </form>
  );
}
