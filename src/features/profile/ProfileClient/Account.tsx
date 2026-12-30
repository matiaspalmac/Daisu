import { useState } from 'react'
import { DownloadSimpleIcon, KeyIcon, LockIcon, WarningIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Field from '@/components/ui/field'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import type { SessionUser } from '@/lib/types/user'
import { Card } from './shared'

function Switch({ label, hint, on, disabled, onChange }: { label: string; hint: string; on: boolean; disabled: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
      <span><span className="block text-sm font-semibold">{label}</span><span className="block text-sm text-[var(--text2)]">{hint}</span></span>
      <input type="checkbox" role="switch" checked={on} disabled={disabled} onChange={onChange}
        className="appearance-none flex-shrink-0 relative w-11 h-6 rounded-full cursor-pointer transition-colors bg-[var(--text3)] checked:bg-[var(--primary)] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform checked:after:translate-x-5" />
    </label>
  )
}

export default function Account({ me, save }: { me: SessionUser; save: (changes: Partial<SessionUser>, message: string) => Promise<boolean> }) {
  const t = useTranslations('ProfilePage.privacy')
  const [busy, setBusy] = useState(false)
  const [passwordError, setPasswordError] = useState<{ field: 'current' | 'confirm'; text: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const user = `/api/users/${me.id}`

  const change = async (changes: Partial<SessionUser>, message: string) => { setBusy(true); await save(changes, message); setBusy(false) }

  const changePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const { current, next, confirm } = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (next !== confirm) return setPasswordError({ field: 'confirm', text: t('changePasswordErrorMismatch') })
    setPasswordError(null)
    setBusy(true)
    const res = await apiFetch('/api/change-password', { method: 'POST', body: JSON.stringify({ currentPassword: current, newPassword: next }) }).catch(() => null)
    setBusy(false)
    if (res?.ok) {
      toast.success(t('changePasswordSuccess'))
      form.reset()
    } else if (res && res.status < 500) setPasswordError({ field: 'current', text: t('changePasswordErrorCurrent') })
    else toast.error(t('changePasswordError'))
  }

  const exportData = async () => {
    setBusy(true)
    try {
      const res = await apiFetch(`${user}/export`)
      if (!res.ok) throw new Error()
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = `daisu-data-${me.id}-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('exportDataSuccess'))
    } catch {
      toast.error(t('exportDataError'))
    }
    setBusy(false)
  }

  const deleteAccount = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email')).trim().toLowerCase()
    if (email !== me.email.toLowerCase()) return setDeleteError(t('deleteAccountEmailMismatch'))
    setBusy(true)
    const res = await apiFetch(`/api/deleteuser/${me.id}`, { method: 'DELETE' }).catch(() => null)
    if (res?.ok) return window.location.assign('/') // the session ended with the account
    setDeleteError(t('deleteAccountError'))
    setBusy(false)
  }

  return (
    <>
      <Card icon={LockIcon} title={t('title')}>
        <div className="divide-y divide-[var(--border)]">
          <Switch label={t('publicTitle')} hint={t(me.is_public ? 'publicDesc' : 'privateDesc')} on={me.is_public} disabled={busy}
            onChange={() => change({ is_public: !me.is_public }, t(me.is_public ? 'nowPrivate' : 'nowPublic'))} />
          <Switch label={t('writeFirstTitle')} hint={t('writeFirstDesc')} on={!!me.write_first} disabled={busy}
            onChange={() => change({ write_first: !me.write_first }, t(me.write_first ? 'writeFirstOff' : 'writeFirstOn'))} />
          <Switch label={t('hideOldMessagesTitle')} hint={t(me.hide_old_messages ? 'hideOldMessagesOn' : 'hideOldMessagesOff')} on={me.hide_old_messages} disabled={busy}
            onChange={() => change({ hide_old_messages: !me.hide_old_messages }, t(me.hide_old_messages ? 'oldMessagesVisible' : 'oldMessagesHidden'))} />
        </div>
      </Card>
      <Card icon={KeyIcon} title={t('changePasswordTitle')}>
        <form onSubmit={changePassword} className="space-y-4 max-w-md">
          <Field label={t('currentPasswordPlaceholder')} type="password" name="current" autoComplete="current-password" maxLength={128} required error={passwordError?.field === 'current' ? passwordError.text : undefined} />
          <Field label={t('newPasswordPlaceholder')} type="password" name="next" autoComplete="new-password" minLength={8} maxLength={128} required hint={t('passwordHint')} />
          <Field label={t('confirmPasswordPlaceholder')} type="password" name="confirm" autoComplete="new-password" minLength={8} maxLength={128} required error={passwordError?.field === 'confirm' ? passwordError.text : undefined} />
          <button disabled={busy} className="btn btn-primary">{t('changePasswordSubmit')}</button>
        </form>
      </Card>
      <Card icon={DownloadSimpleIcon} title={t('exportDataTitle')}>
        <p className="text-sm mb-4 text-[var(--text2)]">{t('exportDataDesc')}</p>
        <button onClick={exportData} disabled={busy} className="btn btn-secondary">{t('exportDataButton')}</button>
      </Card>
      <Card icon={WarningIcon} title={t('deleteAccountTitle')}>
        <p className="text-sm mb-4 text-[var(--text2)]">{t('deleteAccountDesc')}</p>
        <button onClick={() => { setDeleteError(''); setDeleting(true) }} className="btn btn-danger">{t('deleteAccountButton')}</button>
      </Card>
      {deleting && (
        <Modal title={t('deleteAccountConfirmTitle')} closeLabel={t('deleteAccountCancelButton')} onClose={() => setDeleting(false)}>
          <form onSubmit={deleteAccount} className="space-y-4">
            <p className="text-sm text-[var(--text2)]">{t('deleteAccountConfirmDesc')}</p>
            <Field label={t('deleteAccountEmailPlaceholder')} type="email" name="email" autoComplete="off" required autoFocus error={deleteError || undefined} />
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setDeleting(false)} className="btn btn-quiet">{t('deleteAccountCancelButton')}</button>
              <button disabled={busy} className="btn btn-danger">{t('deleteAccountConfirmButton')}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
