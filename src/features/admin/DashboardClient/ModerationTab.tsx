import { XIcon } from '@phosphor-icons/react'
import { useFormatter, useTranslations } from 'next-intl'
import { ask } from '@/components/ui/ask'
import Field from '@/components/ui/field'
import type { Act, Analytics } from './DashboardClient'
import { Panel } from './OverviewTab'

export default function ModerationTab({ analytics: { floodDetection, auditLog, bannedWords }, act }: { analytics: Analytics; act: Act }) {
  const t = useTranslations('Dashboard')
  const format = useFormatter()

  const ban = async ({ id, name }: { id: number; name: string }) => {
    if (await ask({ title: t('users.ban'), text: t('moderation.confirmBanSpam', { name }), action: t('users.ban'), danger: true })) act(`/api/users/${id}/ban`, 'PATCH', { ban: true }, t('toast.banned'))
  }
  const addWord = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const word = String(new FormData(form).get('word')).trim()
    if (await act('/api/analytics/banned-words', 'POST', { word }, t('moderation.wordAdded', { word }))) form.reset()
  }
  const announce = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    act('/api/announcement', 'POST', Object.fromEntries(new FormData(e.currentTarget)), t('toast.announced'))
  }
  const action = (name: string) => {
    const key = `moderation.actions.${name}` as 'moderation.actions.ban_account'
    return t.has(key) ? t(key) : name
  }

  return (
    <div className="space-y-4">
      <Panel title={t('moderation.floodTitle')}>
        {floodDetection.length === 0 ? <p className="text-sm text-[var(--text2)]">{t('moderation.noSpam')}</p> : (
          <ul className="divide-y divide-[var(--border)]">
            {floodDetection.map(f => (
              <li key={`${f.id}-${f.room_name}`} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div className="text-sm min-w-0 break-words"><p className="font-semibold">{f.name}</p><p className="text-[var(--text2)]">{f.room_name} · {t('moderation.messagesIn5Min', { count: f.recent_messages })}</p></div>
                <button onClick={() => ban(f)} className="btn btn-danger btn-sm">{t('users.ban')}</button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={t('moderation.bannedWordsTitle')}>
        <p className="text-sm mb-4 text-[var(--text2)]">{t('moderation.bannedWordsHelp')}</p>
        <form onSubmit={addWord} className="flex items-end gap-2 mb-4 max-w-md">
          <div className="flex-1 min-w-0"><Field label={t('moderation.bannedWordPlaceholder')} name="word" required minLength={2} maxLength={50} autoComplete="off" /></div>
          <button className="btn btn-primary min-h-11">{t('moderation.addWordButton')}</button>
        </form>
        <ul className="flex flex-wrap gap-2">
          {bannedWords.map(word => (
            <li key={word} className="tag pr-1 text-sm">{word}
              <button onClick={() => act(`/api/analytics/banned-words/${encodeURIComponent(word)}`, 'DELETE')} aria-label={t('moderation.removeWord', { word })} className="p-1 rounded-full cursor-pointer hover:bg-[var(--surface3)]"><XIcon size={14} /></button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={t('announcement.title')}>
        <p className="text-sm mb-4 text-[var(--text2)]">{t('announcement.help')}</p>
        <form onSubmit={announce} className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-full sm:min-w-60"><Field label={t('announcement.placeholder')} name="message" maxLength={500} /></div>
          <label><span className="label">{t('announcement.type')}</span>
            <select name="type" className="input">{(['info', 'success', 'warning', 'error'] as const).map(type => <option key={type} value={type}>{t(`announcement.types.${type}`)}</option>)}</select>
          </label>
          <button className="btn btn-primary min-h-11">{t('announcement.publish')}</button>
        </form>
      </Panel>

      <Panel title={t('moderation.auditLogTitle')}>
        {auditLog.length === 0 ? <p className="text-sm text-[var(--text2)]">{t('moderation.noAudit')}</p> : (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t('moderation.auditLogTitle')}>
            <table className="w-full text-sm text-left">
              <thead className="text-[var(--text2)]"><tr>{(['moderator', 'action', 'user', 'room', 'date'] as const).map(c => <th key={c} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">{t(`moderation.table.${c}`)}</th>)}</tr></thead>
              <tbody className="divide-y divide-[var(--border)]">
                {auditLog.map(log => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 font-semibold">{log.mod_name}</td>
                    <td className="px-3 py-2.5"><span className={/^(ban|delete)/.test(log.action) ? 'text-[var(--danger)]' : undefined}>{action(log.action)}</span></td>
                    <td className="px-3 py-2.5">{log.target_name || '—'}</td>
                    <td className="px-3 py-2.5">{log.room_name || '—'}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[var(--text2)]">{format.dateTime(new Date(log.created_at), { dateStyle: 'short', timeStyle: 'short' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  )
}
