import { useState } from 'react'
import { FlagIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'

const REASONS = ['spam', 'offensive', 'harassment', 'inappropriate', 'other'] as const

export default function ReportDialog({ target, onClose }: { target: { message_id: number } | { user_id: number }; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const aboutUser = 'user_id' in target
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null)

  const submit = async () => {
    try {
      const res = await apiFetch('/api/report', { method: 'POST', body: JSON.stringify({ ...target, reason }) })
      if (!res.ok) throw new Error()
      toast.success(t('toast.reportSent'))
      onClose()
    } catch {
      toast.error(t('toast.reportError'))
    }
  }

  return (
    <Modal title={<><FlagIcon size={18} /> {aboutUser ? t('report.titleUser') : t('report.title')}</>} closeLabel={t('report.cancel')} onClose={onClose}>
      <div className="space-y-2 mb-3">
        {REASONS.map(r => (
          <button key={r} onClick={() => setReason(r)} aria-pressed={reason === r}
            className="w-full text-left px-3 py-2 rounded-lg text-sm bg-[var(--surface2)] border border-[var(--border)] aria-pressed:bg-[var(--primary-light)] aria-pressed:text-[var(--primary-text)] aria-pressed:border-[var(--primary)]">
            {t(`report.reasons.${r}`)}
          </button>
        ))}
      </div>
      <button onClick={submit} disabled={!reason} className="w-full py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-40 bg-[#dc2626]">{t('report.submit')}</button>
    </Modal>
  )
}
