import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Avatar from '@/components/ui/avatar'
import Field from '@/components/ui/field'
import { LANGUAGES } from '@/components/ui/flag'
import Modal from '@/components/ui/modal'
import { uploadImage } from '@/lib/api/client'
import { toast } from '@/lib/toast'

export interface User {
  id: number
  name: string
  email: string
  image: string
  cover_image: string
  isAdmin: boolean
  bio: string
  nativelang: string
  targetLang: string
  level: string
  country: string
  interests: string[]
  is_public: boolean
  created_at: string
  last_active: string
  banned_at: string | null
}


/** The whole profile of somebody, for administrators. Use it with `key={user.id}`. */
export default function EditUserModal({ user, onSave, onBirthDate, onClose }: { user: User; onSave: (changes: Partial<User>) => Promise<boolean>; onBirthDate: (date: string) => Promise<boolean>; onClose: () => void }) {
  const t = useTranslations('Dashboard')
  const tl = useTranslations('Languages')
  const [draft, setDraft] = useState(user)
  const [interests, setInterests] = useState(user.interests.join(', '))
  const [saving, setSaving] = useState(false)
  const set = (change: Partial<User>) => setDraft(current => ({ ...current, ...change }))

  const upload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'cover_image') => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      set({ [field]: await uploadImage(file, field === 'image' ? 'avatar' : 'cover') })
    } catch {
      toast.error(t('toast.imageReadError'))
    }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { name, image, cover_image, bio, country, nativelang, targetLang, level, is_public } = draft
    const saved = await onSave({ name, image, cover_image, bio, country, nativelang, targetLang, level, is_public, interests: interests.split(',').map(i => i.trim()).filter(Boolean) })
    if (saved) onClose()
    else setSaving(false)
  }

  const picture = (field: 'image' | 'cover_image') => (
    <span className="flex flex-wrap gap-2">
      <label className="btn btn-quiet btn-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--primary-text)]">{t('editUser.imageUpload')}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => upload(e, field)} /></label>
      {draft[field] && <button type="button" className="btn btn-quiet btn-sm" onClick={() => set({ [field]: '' })}>{t('editUser.imageRemove')}</button>}
    </span>
  )
  const language = (field: 'nativelang' | 'targetLang') => (
    <select value={draft[field]} onChange={e => set({ [field]: e.target.value })} className="input">
      <option value="">{t('editUser.none')}</option>
      {LANGUAGES.map(l => <option key={l} value={l}>{tl(l)}</option>)}
    </select>
  )

  return (
    <Modal title={t('editUser.title')} closeLabel={t('close')} onClose={onClose} className="max-w-md">
      <form onSubmit={save} className="space-y-4">
        <p className="text-sm break-all text-[var(--text2)]">#{user.id} · {user.email}</p>
        <div><span className="label">{t('editUser.image')}</span><span className="flex items-center gap-3"><Avatar id={user.id} name={draft.name} image={draft.image} size={48} />{picture('image')}</span></div>
        <div>
          <span className="label">{t('editUser.cover')}</span>
          {draft.cover_image && <img src={draft.cover_image} alt="" className="w-full h-20 mb-2 rounded-xl object-cover" />}
          {picture('cover_image')}
        </div>
        <label className="block"><span className="label">{t('editUser.name')}</span><input required maxLength={100} value={draft.name} onChange={e => set({ name: e.target.value })} className="input" /></label>
        <label className="block"><span className="label">{t('editUser.bio')}</span><textarea rows={3} maxLength={1000} value={draft.bio} onChange={e => set({ bio: e.target.value })} className="input" /></label>
        <label className="block"><span className="label">{t('editUser.country')}</span><input maxLength={80} value={draft.country} onChange={e => set({ country: e.target.value })} className="input" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="label">{t('editUser.nativeLang')}</span>{language('nativelang')}</label>
          <label className="block"><span className="label">{t('editUser.targetLang')}</span>{language('targetLang')}</label>
        </div>
        <label className="block"><span className="label">{t('editUser.level')}</span>
          <select value={draft.level} onChange={e => set({ level: e.target.value })} className="input">{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(l => <option key={l}>{l}</option>)}</select>
        </label>
        <label className="block"><span className="label">{t('editUser.interests')}</span><input value={interests} onChange={e => setInterests(e.target.value)} className="input" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.is_public} onChange={e => set({ is_public: e.target.checked })} />{t('editUser.isPublic')}</label>
        <button disabled={saving} className="btn btn-primary w-full">{t('editUser.save')}</button>
      </form>
      <form onSubmit={async e => { e.preventDefault(); if (await onBirthDate(String(new FormData(e.currentTarget).get('birth_date')))) onClose() }}
        className="flex flex-wrap items-end gap-2 mt-5 pt-5 border-t border-[var(--border)]">
        <div className="flex-1 min-w-44"><Field label={t('editUser.birthDate')} type="date" name="birth_date" required min="1900-01-01" /></div>
        <button className="btn btn-quiet min-h-11">{t('editUser.birthDateSave')}</button>
        <p className="text-xs text-[var(--text2)]">{t('editUser.birthDateHint')}</p>
      </form>
    </Modal>
  )
}
