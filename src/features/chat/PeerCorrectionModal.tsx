import { useEffect, useState } from 'react'
import { CircleNotchIcon, ThumbsUpIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import type { Message, PeerCorrection } from '@/lib/types/chat'
import { diffWords } from '@/lib/utils/diff'

const BOX = 'px-3 py-2 rounded-xl text-sm break-words bg-[var(--surface2)] border border-[var(--border)]'
const LABEL = 'block text-xs font-semibold mb-1 text-[var(--text3)]'
const STYLE = {
  equal: '',
  removed: 'line-through px-0.5 rounded bg-[#ef4444]/15 text-[#dc2626] dark:text-[#f87171]',
  added: 'font-semibold px-0.5 rounded no-underline bg-[#22c55e]/15 text-[#15803d] dark:text-[#4ade80]',
}

function Diff({ original, corrected }: { original: string; corrected: string }) {
  return (
    <p className={BOX}>
      {diffWords(original, corrected).map(({ text, type }, i) => {
        const Tag = type === 'removed' ? 'del' : type === 'added' ? 'ins' : 'span'
        return <Tag key={i} className={STYLE[type]}>{text}</Tag>
      })}
    </p>
  )
}

export function SubmitCorrectionModal({ message, onClose }: { message: Message; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const [corrected, setCorrected] = useState(message.content)
  const [explanation, setExplanation] = useState('')
  const [sending, setSending] = useState(false)
  const changed = corrected.trim() && corrected.trim() !== message.content.trim()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      // The whole room, this browser included, gets it through the socket
      const res = await apiFetch(`/api/messages/${message.id}/correct`, { method: 'POST', body: JSON.stringify({ corrected_text: corrected.trim(), explanation: explanation.trim() }) })
      if (!res.ok) throw new Error()
      onClose()
    } catch {
      toast.error(t('toast.actionError'))
      setSending(false)
    }
  }

  return (
    <Modal title={t('corrections.modalTitle')} closeLabel={t('report.cancel')} onClose={onClose} className="max-w-md">
      <form onSubmit={submit} className="space-y-4">
        <div><span className={LABEL}>{t('corrections.originalLabel')}</span><p className={`${BOX} italic`}>{message.content}</p></div>
        <label className="block"><span className={LABEL}>{t('corrections.correctedLabel')}</span>
          <textarea value={corrected} onChange={e => setCorrected(e.target.value)} rows={3} maxLength={5000} autoFocus placeholder={t('corrections.correctedPlaceholder')} className={`${BOX} w-full resize-none outline-none focus:border-[var(--primary)]`} />
        </label>
        {changed && <div><span className={LABEL}>{t('corrections.diffPreview')}</span><Diff original={message.content} corrected={corrected.trim()} /></div>}
        <label className="block"><span className={LABEL}>{t('corrections.explanationLabel')}</span>
          <input value={explanation} onChange={e => setExplanation(e.target.value)} maxLength={1000} placeholder={t('corrections.explanationPlaceholder')} className={`${BOX} w-full outline-none focus:border-[var(--primary)]`} />
        </label>
        <button disabled={sending || !changed} className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-[var(--primary)] disabled:opacity-40">{t('corrections.submit')}</button>
      </form>
    </Modal>
  )
}

export function ViewCorrectionsModal({ message, myId, onClose }: { message: Message; myId: number; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const [corrections, setCorrections] = useState<PeerCorrection[] | null>(null)

  useEffect(() => {
    apiFetch(`/api/messages/${message.id}/corrections`)
      .then(res => (res.ok ? res.json() : []))
      .then(setCorrections, () => setCorrections([]))
  }, [message.id])

  const toggleHelpful = async (id: number) => {
    const res = await apiFetch(`/api/corrections/${id}/helpful`, { method: 'POST' }).catch(() => null)
    if (!res?.ok) return toast.error(t('toast.actionError'))
    setCorrections(prev => prev!.map(c => (c.id === id ? { ...c, is_helpful: !c.is_helpful } : c)))
  }

  return (
    <Modal title={t('corrections.viewTitle')} closeLabel={t('miniProfile.close')} onClose={onClose} className="max-w-lg">
      <span className={LABEL}>{t('corrections.originalLabel')}</span>
      <p className={`${BOX} italic mb-4`}>{message.content}</p>
      {!corrections && <CircleNotchIcon size={20} className="animate-spin mx-auto my-6 text-[var(--primary-text)]" />}
      {corrections?.length === 0 && <p className="text-sm text-center py-6 text-[var(--text3)]">{t('corrections.noCorrections')}</p>}
      <ul className="space-y-4">
        {corrections?.map(c => (
          <li key={c.id} className="space-y-2">
            <p className="text-xs font-semibold text-[var(--primary-text)]">{c.corrector_name}</p>
            <Diff original={message.content} corrected={c.corrected_text} />
            {c.explanation && <p className="text-xs text-[var(--text2)]">{c.explanation}</p>}
            {message.senderId === myId ? (
              <button onClick={() => toggleHelpful(c.id)} aria-pressed={c.is_helpful}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border border-[var(--border)] text-[var(--text2)] aria-pressed:border-[#22c55e] aria-pressed:text-[#15803d] dark:aria-pressed:text-[#4ade80]">
                <ThumbsUpIcon size={12} /> {t(c.is_helpful ? 'corrections.unhelpful' : 'corrections.markHelpful')}
              </button>
            ) : c.is_helpful && <span className="flex items-center gap-1 text-xs font-semibold text-[#15803d] dark:text-[#4ade80]"><ThumbsUpIcon size={12} /> {t('corrections.markedHelpful')}</span>}
          </li>
        ))}
      </ul>
    </Modal>
  )
}
