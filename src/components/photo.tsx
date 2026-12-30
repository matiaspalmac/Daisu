import { useState } from 'react'
import { CircleNotchIcon, ImageIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import { apiFetch, shrinkImage } from '@/lib/api/client'
import { toast } from '@/lib/toast'

/** A photo of a conversation, which opens in full in another tab. `ratio` keeps its place while it loads. */
export function Photo({ src, ratio, hidden }: { src: string; ratio?: number; hidden?: boolean }) {
  const t = useTranslations('Photo')
  return (
    <a href={src} target="_blank" rel="noreferrer" title={t('open')} className="block underline">
      {hidden ? t('open') : <img src={src} alt={t('alt')} loading="lazy" draggable={false} className="rounded-xl w-60 max-w-full max-h-80 object-cover" style={{ aspectRatio: ratio }} />}
    </a>
  )
}

export function PhotoButton({ path, disabled, onSent }: { path: string; disabled?: boolean; onSent?: (saved: unknown) => void }) {
  const t = useTranslations('Photo')
  const [sending, setSending] = useState(false)

  const send = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setSending(true)
    try {
      const res = await apiFetch(path, { method: 'POST', body: await shrinkImage(file) })
      if (!res.ok) throw new Error(String(res.status))
      onSent?.(await res.json())
    } catch (error) {
      toast.error(t(error instanceof Error && error.message === '429' ? 'tooMany' : 'sendError'))
    } finally {
      setSending(false)
    }
  }

  return (
    <label title={t('send')} className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 cursor-pointer bg-[var(--surface2)] border border-[var(--border)] text-[var(--text2)] has-disabled:opacity-40 has-focus-visible:outline-2 has-focus-visible:outline-[var(--primary)]">
      {sending ? <CircleNotchIcon size={16} className="animate-spin" /> : <ImageIcon size={17} />}
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={t('send')} disabled={disabled || sending} onChange={send} className="sr-only" />
    </label>
  )
}
