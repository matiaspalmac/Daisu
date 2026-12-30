import { CheckCircleIcon } from '@phosphor-icons/react'
import { useFormatter, useTranslations } from 'next-intl'
import type { Act } from './DashboardClient'
import { ask } from '@/components/ui/ask'
import { Photo } from '@/components/photo'
import { VoiceNote } from '@/components/voice-note'

interface Item { id: number; sender: string; content: string; sent_at: string; reported: boolean; mime: string; seconds: number }

export interface Report {
  id: number
  reason: string
  status: 'pending' | 'resolved' | 'dismissed'
  created_at: string
  message_id: number | null
  dm_message_id: number | null
  /** The photo of the profile that was reported, if it was one */
  photo: '' | 'avatar' | 'cover'
  room_name: string | null
  message_deleted: boolean
  reporter_name: string
  author_id: number
  author_name: string
  items: Item[]
}

const REASONS = ['spam', 'offensive', 'harassment', 'inappropriate', 'other'] as const
const QUIET = 'btn btn-quiet btn-sm'
const DANGER = 'btn btn-secondary btn-sm border-[var(--danger)] text-[var(--danger)]'

export default function ReportsTab({ reports, act, onEditUser }: { reports: Report[]; act: Act; onEditUser: (id: number) => void }) {
  const t = useTranslations('Dashboard')
  const format = useFormatter()

  const resolve = (r: Report, status: Report['status']) => act(`/api/reports/${r.id}`, 'PATCH', { status }, t('toast.reportUpdated'))
  const deleteMessage = async (r: Report) => { if (await act(`/api/reports/${r.id}/message`, 'DELETE')) resolve(r, 'resolved') }
  const removePhoto = async (r: Report) => {
    if (await act('/api/updateuser', 'PUT', { id: r.author_id, [r.photo === 'cover' ? 'cover_image' : 'image']: '' })) resolve(r, 'resolved')
  }
  const ban = async (r: Report) => {
    if (await ask({ title: t('reports.ban'), text: t('reports.banConfirm', { name: r.author_name }), action: t('reports.ban'), danger: true }) && await act(`/api/users/${r.author_id}/ban`, 'PATCH', { ban: true }, t('toast.banned'))) resolve(r, 'resolved')
  }
  const reason = (value: string) => { const known = REASONS.find(k => k === value); return known ? t(`reports.reasons.${known}`) : value }
  const place = (r: Report) => {
    if (r.message_id) return t('reports.inRoom', { room: r.room_name ?? '' })
    if (r.dm_message_id) return t('reports.inDirect')
    return t(`reports.${r.photo || 'profile'}`)
  }

  if (!reports.length) return (
    <div className="text-center py-12 text-[var(--text2)]"><CheckCircleIcon size={40} className="mx-auto mb-2" />{t('reports.empty')}</div>
  )
  return (
    <ul className="space-y-3">
      {reports.map(r => (
        <li key={r.id} className={`panel p-4 ${r.status === 'pending' ? 'border-[var(--danger)]' : ''}`}>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`tag ${r.status === 'pending' ? 'tone-danger' : r.status === 'resolved' ? 'tone-success' : ''}`}>{t(`reports.status.${r.status}`)}</span>
            <strong>{reason(r.reason)}</strong>
            <span className="text-sm text-[var(--text2)]">{place(r)}</span>
          </div>
          {r.items.length > 0 ? (
            <ol className="mb-2 space-y-1">
              {r.items.map(item => (
                <li key={item.id} className={`text-sm p-2 rounded-lg break-words ${item.reported ? 'bg-[var(--surface2)] border-l-4 border-[var(--danger)]' : 'text-[var(--text2)] pl-3'}`}>
                  {item.id !== 0 && <span className="text-xs font-semibold">{item.sender} · {format.dateTime(new Date(item.sent_at), { dateStyle: 'short', timeStyle: 'short' })}</span>}
                  <div>{!item.reported || !item.mime ? item.content
                    : item.mime.startsWith('audio/') ? <VoiceNote src={`/api/reports/${r.id}/items/${item.id}`} seconds={item.seconds} />
                    : <Photo src={`/api/reports/${r.id}/items/${item.id}`} />}</div>
                </li>
              ))}
            </ol>
          ) : (r.message_id || r.dm_message_id || r.photo) && <p className="text-sm mb-2 text-[var(--text2)]">{t('reports.forgotten')}</p>}
          <p className="text-sm mb-3 flex flex-wrap gap-x-3 text-[var(--text2)]">
            <span>{t('reports.author')} <strong className="text-[var(--text)]">{r.author_name}</strong></span>
            <span>{t('reports.by')} <strong className="text-[var(--text2)]">{r.reporter_name}</strong></span>
            <span>{format.dateTime(new Date(r.created_at), { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(r.message_id || r.dm_message_id) && !r.message_deleted && <button onClick={() => deleteMessage(r)} className={DANGER}>{t('reports.deleteMessage')}</button>}
            {r.photo && r.status === 'pending' && <button onClick={() => removePhoto(r)} className={DANGER}>{t('reports.removePhoto')}</button>}
            <button onClick={() => ban(r)} className={DANGER}>{t('reports.ban')}</button>
            <button onClick={() => onEditUser(r.author_id)} className={QUIET}>{t('reports.editProfile')}</button>
            {r.status === 'pending' ? <>
              <button onClick={() => resolve(r, 'resolved')} className="btn btn-primary btn-sm">{t('reports.resolve')}</button>
              <button onClick={() => resolve(r, 'dismissed')} className={QUIET}>{t('reports.dismiss')}</button>
            </> : <button onClick={() => resolve(r, 'pending')} className={QUIET}>{t('reports.reopen')}</button>}
          </div>
        </li>
      ))}
    </ul>
  )
}
