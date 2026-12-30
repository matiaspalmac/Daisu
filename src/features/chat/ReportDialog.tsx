import { useState } from 'react'
import { FlagIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'

const REASONS = ['spam', 'offensive', 'harassment', 'inappropriate', 'other'] as const
const OPTION = 'w-full text-left px-3 py-2 rounded-lg text-sm bg-[var(--surface2)] border border-[var(--border)] aria-pressed:bg-[var(--primary-light)] aria-pressed:text-[var(--primary-text)] aria-pressed:border-[var(--primary)]'

type Target = { message_id: number } | { dm_message_id: number } | { user_id: number }

interface ReportDialogProps {
  target: Target
  /** Pictures of the profile that can be reported by themselves */
  photos?: ('avatar' | 'cover')[]
  /** In private conversations, whoever reports decides if the messages around are shared too */
  isPrivate?: boolean
  onClose: () => void
}

export default function ReportDialog({ target, photos = [], isPrivate = false, onClose }: ReportDialogProps) {
  const t = useTranslations('ChatPage')
  const aboutUser = 'user_id' in target
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null)
  const [photo, setPhoto] = useState<'' | 'avatar' | 'cover'>('')
  const [context, setContext] = useState(false)

  const submit = async () => {
    try {
      const res = await apiFetch('/api/report', { method: 'POST', body: JSON.stringify({ ...target, reason, photo, context }) })
      if (!res.ok) throw new Error()
      toast.success(t('toast.reportSent'))
      onClose()
    } catch {
      toast.error(t('toast.reportError'))
    }
  }

  return (
    <Modal title={<><FlagIcon size={18} /> {aboutUser ? t('report.titleUser') : t('report.title')}</>} closeLabel={t('report.cancel')} onClose={onClose}>
      {photos.length > 0 && (
        <div role="group" aria-label={t('report.what')} className="mb-4 space-y-2">
          <p className="text-sm font-semibold">{t('report.what')}</p>
          {(['', ...photos] as const).map(p => <button key={p} onClick={() => setPhoto(p)} aria-pressed={photo === p} className={OPTION}>{t(`report.about.${p || 'profile'}`)}</button>)}
        </div>
      )}
      <div role="group" aria-label={t('report.why')} className="space-y-2 mb-3">
        <p className="text-sm font-semibold">{t('report.why')}</p>
        {REASONS.map(r => <button key={r} onClick={() => setReason(r)} aria-pressed={reason === r} className={OPTION}>{t(`report.reasons.${r}`)}</button>)}
      </div>
      {isPrivate && (
        <label className="flex items-start gap-2 mb-3 text-sm cursor-pointer">
          <input type="checkbox" checked={context} onChange={e => setContext(e.target.checked)} className="mt-1" />
          <span>{t('report.context')}<span className="block text-sm text-[var(--text2)]">{t('report.contextHelp')}</span></span>
        </label>
      )}
      <button onClick={submit} disabled={!reason} className="btn btn-danger w-full">{t('report.submit')}</button>
    </Modal>
  )
}
