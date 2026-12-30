import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { CameraIcon, PlusIcon, XIcon } from '@phosphor-icons/react'
import Avatar from '@/components/ui/avatar'
import Field from '@/components/ui/field'
import { LANGUAGES } from '@/components/ui/flag'
import { uploadImage } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import type { SessionUser } from '@/lib/types/user'
import { card, LEVELS } from './shared'

const SUGGESTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const

/** Everything that other people see of somebody, in one form. */
export default function EditProfile({ me, onSave, onClose }: { me: SessionUser; onSave: (changes: Partial<SessionUser>) => Promise<boolean>; onClose: () => void }) {
  const t = useTranslations('ProfilePage')
  const tl = useTranslations('Languages')
  const [draft, setDraft] = useState(me)
  const [interest, setInterest] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (change: Partial<SessionUser>) => setDraft(current => ({ ...current, ...change }))

  const upload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'cover_image') => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      set({ [field]: await uploadImage(file, field === 'image' ? 'avatar' : 'cover') })
    } catch {
      toast.error(t('toast.invalidImage'))
    }
    setBusy(false)
  }
  const add = (text: string) => {
    const tag = text.trim()
    if (tag && !draft.interests.includes(tag)) set({ interests: [...draft.interests, tag] })
    setInterest('')
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const { name, image, cover_image, bio, nativelang, targetLang, level, country, interests } = draft
    if (await onSave({ name, image, cover_image, bio, nativelang, targetLang, level, country, interests })) onClose()
    else setBusy(false)
  }

  const picture = (field: 'image' | 'cover_image', label: string) => (
    <label className="btn btn-quiet focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-[var(--primary-text)]">
      <CameraIcon size={16} /> {label}
      <input type="file" accept="image/*" className="sr-only" onChange={e => upload(e, field)} />
    </label>
  )
  const language = (field: 'nativelang' | 'targetLang', label: string) => (
    <label>
      <span className="label">{label}</span>
      <select value={draft[field] || ''} onChange={e => set({ [field]: e.target.value })} className="input">
        <option value="">{t('langs.selectLang')}</option>
        {LANGUAGES.map(l => <option key={l} value={l}>{tl(l)}</option>)}
      </select>
    </label>
  )

  return (
    <form onSubmit={submit} className={`${card} space-y-5 mb-6`}>
      <h2 className="text-xl font-bold">{t('editTitle')}</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Avatar id={me.id} name={draft.name} image={draft.image} size={72} />
        {picture('image', t('photoChange'))}
        {picture('cover_image', t('coverChange'))}
        {draft.cover_image && <img src={draft.cover_image} alt="" className="h-18 w-40 rounded-xl object-cover" />}
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <Field label={t('name')} required maxLength={100} value={draft.name} onChange={e => set({ name: e.target.value })} autoFocus />
        <Field label={t('sections.location')} maxLength={80} value={draft.country} onChange={e => set({ country: e.target.value })} placeholder={t('country.placeholder')} autoComplete="country-name" />
        {language('nativelang', t('langs.native'))}
        {language('targetLang', t('langs.target'))}
      </div>
      <fieldset>
        <legend className="label">{t('langs.level')}</legend>
        <div className="flex flex-wrap gap-2">
          {LEVELS.map(l => <button key={l} type="button" aria-pressed={draft.level === l} onClick={() => set({ level: l })} className="chip">{l}</button>)}
        </div>
        <p className="mt-1.5 text-xs text-[var(--text2)]">{t('langs.levelHint')}</p>
      </fieldset>
      <label className="block">
        <span className="label">{t('sections.bio')}</span>
        <textarea rows={3} maxLength={1000} value={draft.bio} onChange={e => set({ bio: e.target.value })} placeholder={t('bio.placeholder')} className="input" />
      </label>
      <div>
        <div className="flex items-end gap-2">
          <div className="flex-1 min-w-0">
            <Field label={t('sections.interests')} maxLength={40} value={interest} onChange={e => setInterest(e.target.value)} placeholder={t('interests.add')}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(interest) } }} />
          </div>
          <button type="button" onClick={() => add(interest)} aria-label={t('interests.addButton')} className="btn btn-soft min-h-11"><PlusIcon size={18} /></button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {draft.interests.map(tag => (
            <button key={tag} type="button" onClick={() => set({ interests: draft.interests.filter(i => i !== tag) })} aria-label={t('interests.remove', { tag })} className="tag tone-primary min-h-7 cursor-pointer">
              {tag} <XIcon size={12} />
            </button>
          ))}
          {SUGGESTIONS.map(i => t(`interests.s${i}`)).filter(s => !draft.interests.includes(s)).slice(0, 6).map(s => (
            <button key={s} type="button" onClick={() => add(s)} className="tag min-h-7 cursor-pointer hover:underline"><PlusIcon size={12} /> {s}</button>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn btn-quiet">{t('cancelButton')}</button>
        <button disabled={busy} className="btn btn-primary">{t('saveButton')}</button>
      </div>
    </form>
  )
}
