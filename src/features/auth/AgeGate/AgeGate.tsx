'use client'

import { useState } from 'react'
import { CircleNotchIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Logo from '@/components/logo'
import { ask } from '@/components/ui/ask'
import Field from '@/components/ui/field'
import { Link } from '@/i18n/routing'
import { apiFetch } from '@/lib/api/client'
import { signOut, useSession } from '@/lib/session'
import { toast } from '@/lib/toast'
import type { SessionUser } from '@/lib/types/user'

/** Takes the place of the whole app while the age of the account is unknown or below the minimum. */
export default function AgeGate({ user }: { user: SessionUser }) {
  const t = useTranslations('Age')
  const { update } = useSession()
  const [birth, setBirth] = useState('')
  const [busy, setBusy] = useState(false)
  const under = user.age === 'under'

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!await ask({ title: t('confirmTitle'), text: t('confirm', { date: birth.split('-').reverse().join('/') }), action: t('save') })) return
    setBusy(true)
    const res = await apiFetch('/api/birth-date', { method: 'POST', body: JSON.stringify({ birth_date: birth }) }).catch(() => null)
    if (!res || (!res.ok && res.status !== 403 && res.status !== 409)) toast.error(t('error'))
    else await update()
    setBusy(false)
  }

  const remove = async () => {
    if (!await ask({ title: t('delete'), text: t('deleteConfirm'), action: t('delete'), danger: true })) return
    const res = await apiFetch(`/api/deleteuser/${user.id}`, { method: 'DELETE' }).catch(() => null)
    if (res?.ok) window.location.assign('/')
    else toast.error(t('error'))
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Logo className="h-12 w-auto mx-auto mb-6" />
        <div className="panel p-6 space-y-4">
          <h1 className="text-2xl font-extrabold">{t(under ? 'underTitle' : 'title')}</h1>
          <p className="text-sm leading-relaxed text-[var(--text2)]">{t(under ? 'underText' : 'text')}</p>
          {!under && (
            <form onSubmit={save} className="space-y-4">
              <Field type="date" label={t('label')} hint={t('hint')} value={birth} onChange={e => setBirth(e.target.value)} required
                min="1900-01-01" max={new Date().toISOString().slice(0, 10)} autoComplete="bday" />
              <button disabled={busy} className="btn btn-primary w-full">{busy && <CircleNotchIcon size={16} className="animate-spin" />} {t('save')}</button>
            </form>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-4 border-t border-[var(--border)] text-sm font-semibold text-[var(--primary-text)]">
            <button onClick={signOut} className="py-1 hover:underline">{t('signOut')}</button>
            <a href={`/api/users/${user.id}/export`} download="daisu.json" className="py-1 hover:underline">{t('export')}</a>
            <button onClick={remove} className="py-1 hover:underline text-[var(--danger)]">{t('delete')}</button>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-[var(--text2)]">
          <Link href="/privacy" className="underline">{t('privacy')}</Link> · <Link href="/terms" className="underline">{t('terms')}</Link> · <Link href="/contact" className="underline">{t('contact')}</Link>
        </p>
      </div>
    </div>
  )
}
