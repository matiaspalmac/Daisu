import { useEffect, useEffectEvent, useState } from 'react'
import { ArrowsClockwiseIcon, CaretDownIcon, ChatsIcon } from '@phosphor-icons/react'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import { ask } from '@/components/ui/ask'
import { apiFetch } from '@/lib/api/client'
import { socket } from '@/lib/socket'
import { toast } from '@/lib/toast'

interface Talk {
  id: number
  title: string
  topic: string
  questions: string[]
  switch_halfway: boolean
  starts_at: string
  ends_at: string
  host_user_id: number
  host_name: string
}

const MINUTE = 60_000

/** The script of the talk that is on in the room, or about to start. */
export default function TalkPanel({ roomId, myId, canModerate }: { roomId: number; myId: number; canModerate: boolean }) {
  const t = useTranslations('Talk')
  const format = useFormatter()
  const now = useNow({ updateInterval: 15_000 }).getTime()
  const [talk, setTalk] = useState<Talk | null>(null)

  useEffect(() => {
    const load = async () => {
      const res = await apiFetch(`/api/rooms/${roomId}/talk`).catch(() => null)
      if (res?.ok) setTalk(res.status === 204 ? null : await res.json())
    }
    const off = socket.onReady(load)
    const timer = setInterval(load, 5 * MINUTE)
    return () => { off(); clearInterval(timer) }
  }, [roomId])

  const starts = talk ? Date.parse(talk.starts_at) : 0
  const ends = talk ? Date.parse(talk.ends_at) : 0
  const half = talk?.switch_halfway ? (starts + ends) / 2 : 0

  const announce = useEffectEvent(() => toast.success(t('switchNow'), 12_000))
  useEffect(() => {
    const wait = half - Date.now()
    if (wait <= 0) return
    const timer = setTimeout(announce, wait)
    return () => clearTimeout(timer)
  }, [half])

  if (!talk || now < starts - 30 * MINUTE || now >= ends) return null

  const time = (ms: number) => format.dateTime(new Date(ms), { hour: '2-digit', minute: '2-digit' })
  const cancel = async () => {
    if (!await ask({ title: t('cancel'), text: t('cancelConfirm', { title: talk.title }), action: t('cancel'), danger: true })) return
    const res = await apiFetch(`/api/events/${talk.id}`, { method: 'DELETE' }).catch(() => null)
    if (!res?.ok) return toast.error(t('error'))
    setTalk(null)
    toast.success(t('cancelled'))
  }

  return (
    <details aria-label={t('title')} className="group flex-shrink-0 max-h-[40%] overflow-y-auto bg-[var(--primary-light)] text-[var(--text)] border-b border-[var(--border)]">
      <summary className="flex flex-wrap items-center gap-x-2 px-4 py-1.5 text-sm font-semibold cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <ChatsIcon size={17} weight="fill" className="flex-shrink-0 text-[var(--primary-text)]" />
        <span className="flex-1 min-w-0 truncate">{talk.topic || talk.title}</span>
        {half > 0 && now >= half && <span className="max-sm:order-last max-sm:basis-full flex items-center gap-1.5 text-xs text-[var(--primary-text)]"><ArrowsClockwiseIcon size={14} className="flex-shrink-0" /> {t('switchNow')}</span>}
        <span className="flex-shrink-0 text-xs font-medium text-[var(--text2)]">{now < starts ? t('startsAt', { time: time(starts) }) : t('until', { time: time(ends) })}</span>
        <CaretDownIcon size={14} className="flex-shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pt-1.5 pb-3 space-y-2">
        {now < half && (
          <p className="flex items-center gap-2 text-sm text-[var(--text2)]">
            <ArrowsClockwiseIcon size={16} className="flex-shrink-0" /> {t('switchAt', { time: time(half) })}
          </p>
        )}
        {talk.questions.length > 0 && (
          <ol className="list-decimal pl-5 space-y-1 text-sm">{talk.questions.map(q => <li key={q} className="break-words">{q}</li>)}</ol>
        )}
        <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text2)]">
          {t('host', { name: talk.host_name })}
          {(canModerate || talk.host_user_id === myId) && <button onClick={cancel} className="py-1 font-semibold underline text-[var(--danger)]">{t('cancel')}</button>}
        </p>
      </div>
    </details>
  )
}
