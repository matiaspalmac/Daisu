import { ShieldIcon } from '@phosphor-icons/react'
import { useFormatter, useTranslations } from 'next-intl'
import { Photo } from '@/components/photo'
import { VoiceNote } from '@/components/voice-note'
import Avatar from '@/components/ui/avatar'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { useApi } from '@/lib/hooks/use-api'
import { toast } from '@/lib/toast'
import type { ChatRoom, RoomBan, RoomReport } from '@/lib/types/chat'

const BUTTON = 'btn btn-quiet btn-sm'
const REASONS = ['spam', 'offensive', 'harassment', 'inappropriate', 'other'] as const

/** What a moderator has to look at in one room: its reports and the people thrown out. */
export default function ModerationPanel({ room, onBan, onClose }: { room: ChatRoom; onBan: (userId: number) => Promise<void>; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const format = useFormatter()
  const reports = useApi<RoomReport[]>(`/api/rooms/${room.id}/reports`)
  const bans = useApi<RoomBan[]>(`/api/rooms/${room.id}/bans`)
  const pending = reports.data?.filter(r => r.status === 'pending')

  const act = async (path: string, init: RequestInit) => {
    const res = await apiFetch(path, init).catch(() => null)
    if (!res?.ok) toast.error(t('toast.actionError'))
    reports.reload()
    bans.reload()
    return !!res?.ok
  }
  const resolve = (id: number, status: 'resolved' | 'dismissed') => act(`/api/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
  const reason = (value: string) => { const known = REASONS.find(r => r === value); return known ? t(`report.reasons.${known}`) : value }

  return (
    <Modal title={<><ShieldIcon size={18} /> {t('modPanel.title')}</>} closeLabel={t('miniProfile.close')} onClose={onClose} className="max-w-lg">
      <h3 className="text-sm font-bold mb-2">{t('modPanel.reports')}</h3>
      {(reports.error || bans.error) && <p role="alert" className="text-sm mb-2">{t('toast.actionError')}</p>}
      {pending?.length === 0 && <p className="text-sm mb-4 text-[var(--text2)]">{t('modPanel.noReports')}</p>}
      <ul className="space-y-2 mb-5">
        {pending?.map(r => (
          <li key={r.id} className="p-3 rounded-xl bg-[var(--surface2)]">
            <p className="text-xs mb-1 text-[var(--text2)]"><strong className="text-[var(--text)]">{r.author_name}</strong> · {reason(r.reason)}</p>
            <div className="text-sm mb-2 break-words">{r.message_deleted ? r.message_content : r.voice ? <VoiceNote src={`/api/messages/${r.message_id}/file`} seconds={r.voice} /> : r.photo ? <Photo src={`/api/messages/${r.message_id}/file`} ratio={r.photo} /> : r.message_content}</div>
            <div className="flex flex-wrap gap-1.5">
              {!r.message_deleted && <button className={BUTTON} onClick={async () => { if (await act(`/api/messages/${r.message_id}`, { method: 'DELETE' })) resolve(r.id, 'resolved') }}>{t('actions.deleteMessage')}</button>}
              <button className={BUTTON} onClick={() => onBan(r.author_id).then(bans.reload)}>{t('actions.banUser')}</button>
              <button className={BUTTON} onClick={() => resolve(r.id, 'resolved')}>{t('modPanel.resolve')}</button>
              <button className={BUTTON} onClick={() => resolve(r.id, 'dismissed')}>{t('modPanel.dismiss')}</button>
            </div>
          </li>
        ))}
      </ul>
      <h3 className="text-sm font-bold mb-2">{t('modPanel.bans')}</h3>
      {bans.data?.length === 0 && <p className="text-sm text-[var(--text2)]">{t('modPanel.noBans')}</p>}
      <ul className="space-y-1">
        {bans.data?.map(b => (
          <li key={b.id} className="flex items-center gap-3 py-1">
            <Avatar id={b.id} name={b.name} image={b.image} size={32} />
            <span className="flex-1 min-w-0">
              <span className="block truncate text-sm font-semibold">{b.name}</span>
              <span className="block text-xs text-[var(--text2)]">{b.expires_at ? t('modPanel.until', { date: format.dateTime(new Date(b.expires_at), { dateStyle: 'short', timeStyle: 'short' }) }) : t('modPanel.forever')}</span>
            </span>
            <button className={BUTTON} onClick={() => act(`/api/rooms/${room.id}/bans/${b.id}`, { method: 'DELETE' })}>{t('modPanel.unban')}</button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
