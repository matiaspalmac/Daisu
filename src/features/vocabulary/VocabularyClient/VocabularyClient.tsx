'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { ArrowCounterClockwiseIcon, CheckIcon, CircleNotchIcon, MagnifyingGlassIcon, PlusIcon, TrashIcon, XIcon } from '@phosphor-icons/react'
import Image from 'next/image'
import { ask } from '@/components/ui/ask'
import Field from '@/components/ui/field'
import Flag, { LANGUAGES, type Language } from '@/components/ui/flag'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { useApi } from '@/lib/hooks/use-api'
import { useSession } from '@/lib/session'
import { toast } from '@/lib/toast'

interface Word {
  id: number
  word: string
  translation: string
  language: string
  context_sentence?: string
  notes?: string
  mastery_level: number
}

const LEVELS = [0, 1, 2, 3] as const
const TONES = ['', 'tone-info', 'tone-warning', 'tone-success']
/** With fewer words than these, the page invites to save another one */
const FEW = 5
const level = (word: Word) => LEVELS[word.mastery_level] ?? 0

export default function VocabularyClient() {
  const t = useTranslations('VocabularyPage')
  const tl = useTranslations('Languages')
  const [language, setLanguage] = useState('')
  const [mastery, setMastery] = useState('')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('') // the search, once the person stops typing
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])
  const [dialog, setDialog] = useState<'add' | 'review' | null>(null)

  const filters = { ...(language && { language }), ...(mastery && { mastery_level: mastery }), ...(query && { search: query }) }
  const filtered = Object.keys(filters).length > 0
  const { data: words, error, reload: reloadWords } = useApi<Word[]>(`/api/vocabulary?${new URLSearchParams({ limit: '200', ...filters })}`)
  const { data: stats, reload: reloadStats } = useApi<{ by_mastery_level: Array<{ mastery_level: number; count: number }> }>('/api/vocabulary/stats')
  const { data: review = [], reload: reloadReview } = useApi<Word[]>('/api/vocabulary/review')
  const reload = () => { reloadWords(); reloadStats(); reloadReview() }
  const count = (n: number) => stats?.by_mastery_level.find(row => row.mastery_level === n)?.count ?? 0
  const total = LEVELS.reduce((sum: number, n) => sum + count(n), 0)

  const request = async (path: string, method: string, body?: object) => {
    const res = await apiFetch(path, { method, body: body && JSON.stringify(body) }).catch(() => null)
    if (!res?.ok) toast.error(t('error'))
    return !!res?.ok
  }
  const add = async (word: object) => {
    const added = await request('/api/vocabulary', 'POST', word)
    if (added) { reload(); toast.success(t('added')) }
    return added
  }
  const remove = async ({ id, word }: Word) => {
    if (await ask({ title: t('deleteTitle', { word }), action: t('deleteWord'), danger: true }) && await request(`/api/vocabulary/${id}`, 'DELETE')) reload()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold">{t('title')}</h1>
          <p className="mt-1 text-[var(--text2)]">{t('subtitle')}</p>
        </div>
        <button onClick={() => setDialog('add')} className={`btn ${review.length ? 'btn-secondary' : 'btn-primary'} self-start sm:self-auto`}><PlusIcon size={16} /> {t('addButton')}</button>
      </div>

      {review.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-8 flex flex-wrap items-center justify-between gap-4 bg-[var(--primary-light)]">
          <div className="pr-20 sm:pr-0">
            <h2 className="text-2xl font-extrabold">{t('review.title', { count: review.length })}</h2>
            <p className="text-sm mt-1 text-[var(--text2)]">{t('review.text')}</p>
          </div>
          <button onClick={() => setDialog('review')} className="btn btn-primary min-h-12 px-6 sm:mr-24"><ArrowCounterClockwiseIcon size={18} /> {t('reviewButton')}</button>
          <Image src="/brand/stickers/flower.webp" alt="" width={406} height={399} sizes="208px" className="absolute top-3 right-3 w-20 h-auto rotate-12 pointer-events-none" />
        </section>
      )}

      <div className="flex flex-wrap gap-3 mb-6">
        <label className="relative block flex-1 basis-full sm:basis-0">
          <MagnifyingGlassIcon size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t('filters.search')} aria-label={t('filters.search')} className="input pl-10 bg-[var(--surface)]" />
        </label>
        <select value={language} onChange={e => setLanguage(e.target.value)} aria-label={t('addWord.language')} className="input filter-select">
          <option value="">{t('filters.allLangs')}</option>
          {LANGUAGES.map(l => <option key={l} value={l}>{tl(l)}</option>)}
        </select>
        <select value={mastery} onChange={e => setMastery(e.target.value)} aria-label={t('filters.mastery')} className="input filter-select">
          <option value="">{t('filters.allLevels')}{stats && ` (${total})`}</option>
          {LEVELS.map(n => <option key={n} value={n}>{t(`mastery.${n}`)}{stats && ` (${count(n)})`}</option>)}
        </select>
      </div>

      <p role="status" className="sr-only">{words && t('wordCount', { count: words.length })}</p>
      {error ? (
        <div role="alert" className="panel py-12 px-4 text-center">
          <p className="mb-4 text-[var(--text2)]">{t('loadError')}</p>
          <button onClick={reload} className="btn btn-secondary">{t('retry')}</button>
        </div>
      ) : !words ? (
        <div className="panel py-16"><CircleNotchIcon size={28} className="animate-spin mx-auto text-[var(--primary-text)]" /></div>
      ) : words.length === 0 ? (
        <div className="panel flex flex-col items-center py-12 px-4 gap-3 text-center">
          <Image src="/brand/vocabulary.webp" alt="" width={720} height={480} className="w-64 h-auto" />
          <h2 className="text-lg font-bold">{t(filtered ? 'noMatches' : 'empty.title')}</h2>
          {!filtered && <p className="text-sm text-[var(--text2)]">{t('empty.subtitle')}</p>}
        </div>
      ) : <>
        <ul className="panel divide-y divide-[var(--border)]">
          {words.map(word => (
            <li key={word.id} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3">
              <Flag code={word.language} size={24} />
              <div className="flex-1 min-w-0 break-words">
                <p className="text-xl font-extrabold leading-tight" style={{ fontFamily: 'var(--font-display)' }} lang={word.language}>{word.word}</p>
                <p className="text-[var(--text2)]">{word.translation}</p>
                {word.context_sentence && <p lang={word.language} className="text-sm italic text-[var(--text3)]">{word.context_sentence}</p>}
              </div>
              <p className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5">
                <span className="tag">{LANGUAGES.some(l => l === word.language) ? tl(word.language as Language) : word.language}</span>
                <span className={`tag ${TONES[level(word)]}`}>{t(`mastery.${level(word)}`)}</span>
              </p>
              <button onClick={() => remove(word)} aria-label={t('deleteTitle', { word: word.word })} title={t('deleteWord')} className="btn btn-icon text-[var(--text3)] hover:text-[var(--danger)] hover:bg-[var(--surface2)]"><TrashIcon size={16} /></button>
            </li>
          ))}
        </ul>
        {!filtered && words.length < FEW && (
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 p-6 rounded-2xl text-center sm:text-left border-2 border-dashed border-[var(--border)]">
            <h2 className="text-xl font-bold">{t('more')}</h2>
            <button onClick={() => setDialog('add')} className="btn btn-secondary"><PlusIcon size={16} /> {t('addButton')}</button>
          </div>
        )}
      </>}

      {dialog === 'add' && <AddWord onAdd={add} onClose={() => setDialog(null)} />}
      {dialog === 'review' && (
        <Review words={review} onClose={() => { setDialog(null); reload() }}
          onAnswer={(id, correct) => request(`/api/vocabulary/${id}/review`, 'POST', { correct })} />
      )}
    </div>
  )
}

/** Cards one by one: the word first, and its translation when the person asks. The list does not change while it is open. */
function Review({ words: list, onAnswer, onClose }: { words: Word[]; onAnswer: (id: number, correct: boolean) => Promise<boolean>; onClose: () => void }) {
  const t = useTranslations('VocabularyPage')
  const [words] = useState(list)
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const [saving, setSaving] = useState(false)
  const [correct, setCorrect] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  useEffect(() => { next.current?.focus() }, [index, shown]) // the button that had the focus is gone
  const word = words[index]

  const answer = async (knew: boolean) => {
    setSaving(true)
    if (await onAnswer(word.id, knew)) {
      if (knew) setCorrect(correct + 1)
      setShown(false)
      setIndex(index + 1)
    }
    setSaving(false)
  }

  return (
    <Modal title={t('reviewButton')} closeLabel={t('flashcard.close')} onClose={onClose} className="max-w-md">
      {!word ? (
        <div className="text-center">
          <Image src="/brand/wow.webp" alt="" width={220} height={105} className="w-40 h-auto mx-auto mb-4 -rotate-6" />
          <h3 className="text-xl font-bold mb-1">{t('flashcard.doneTitle')}</h3>
          <p role="status" className="mb-6 text-[var(--text2)]">{t('flashcard.doneResult', { correct, total: words.length })}</p>
          <button ref={next} onClick={onClose} className="btn btn-primary w-full">{t('flashcard.close')}</button>
        </div>
      ) : (
        <>
          <p className="text-sm mb-2 text-[var(--text2)]">{t('flashcard.progress', { current: index + 1, total: words.length })}</p>
          <div aria-hidden="true" className="h-2 mb-5 rounded-full overflow-hidden bg-[var(--surface3)]"><div className="h-full bg-[var(--primary)] transition-[width]" style={{ width: `${index / words.length * 100}%` }} /></div>
          <div aria-live="polite" className="min-h-52 flex flex-col items-center justify-center gap-3 p-6 rounded-2xl text-center break-words bg-[var(--primary-light)]">
            <Flag code={word.language} size={24} />
            <p lang={word.language} className="text-3xl font-extrabold max-w-full">{word.word}</p>
            {word.context_sentence && <p lang={word.language} className="text-sm italic text-[var(--text2)]">{word.context_sentence}</p>}
            {shown && <>
              <p className="text-2xl font-bold max-w-full text-[var(--primary-text)]">{word.translation}</p>
              {word.notes && <p className="text-sm text-[var(--text2)]">{word.notes}</p>}
            </>}
          </div>
          {shown ? (
            <div className="grid grid-cols-2 gap-2 mt-5">
              <button ref={next} onClick={() => answer(false)} disabled={saving} className="btn btn-quiet min-h-12"><XIcon size={18} /> {t('flashcard.incorrect')}</button>
              <button onClick={() => answer(true)} disabled={saving} className="btn btn-primary min-h-12"><CheckIcon size={18} /> {t('flashcard.correct')}</button>
            </div>
          ) : <button ref={next} onClick={() => setShown(true)} className="btn btn-primary min-h-12 w-full mt-5">{t('flashcard.tapToReveal')}</button>}
        </>
      )}
    </Modal>
  )
}

function AddWord({ onAdd, onClose }: { onAdd: (word: object) => Promise<boolean>; onClose: () => void }) {
  const t = useTranslations('VocabularyPage.addWord')
  const tl = useTranslations('Languages')
  const { data: session } = useSession()
  const [language, setLanguage] = useState<Language>(() => LANGUAGES.find(l => l === session?.user.targetLang) ?? 'en')
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    if (await onAdd({ ...Object.fromEntries(new FormData(e.currentTarget)), language })) onClose()
    else setSaving(false)
  }

  return (
    <Modal title={t('title')} closeLabel={t('cancel')} onClose={onClose} className="max-w-md">
      <form onSubmit={submit} className="space-y-4">
        <fieldset>
          <legend className="label">{t('language')}</legend>
          <div className="flex flex-wrap gap-2">{LANGUAGES.map(l => <button key={l} type="button" onClick={() => setLanguage(l)} aria-pressed={language === l} className="chip"><Flag code={l} /> {tl(l)}</button>)}</div>
        </fieldset>
        <Field label={t('word')} name="word" required maxLength={100} pattern=".*\S.*" autoFocus placeholder={t('wordPlaceholder')} />
        <Field label={t('translation')} name="translation" required maxLength={200} pattern=".*\S.*" placeholder={t('translationPlaceholder')} />
        <Field label={t('context')} name="context_sentence" maxLength={500} placeholder={t('contextPlaceholder')} />
        <label className="block"><span className="label">{t('notes')}</span><textarea name="notes" rows={2} maxLength={500} placeholder={t('notesPlaceholder')} className="input" /></label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-quiet">{t('cancel')}</button>
          <button disabled={saving} className="btn btn-primary">{t('submit')}</button>
        </div>
      </form>
    </Modal>
  )
}
