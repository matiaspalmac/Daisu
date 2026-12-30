import { ChatCircleIcon, FlagIcon, HashIcon, UserPlusIcon, UsersIcon } from '@phosphor-icons/react'
import { useFormatter, useLocale, useNow, useTranslations } from 'next-intl'
import Avatar from '@/components/ui/avatar'
import Flag, { LANGUAGES } from '@/components/ui/flag'
import type { Analytics } from './DashboardClient'
import type { User } from './EditUserModal'

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel p-5"><h2 className="text-lg font-bold mb-4">{title}</h2>{children}</section>
}

const Bar = ({ percentage }: { percentage: number }) => (
  <div aria-hidden="true" className="h-2 mt-1 rounded-full overflow-hidden bg-[var(--surface3)]"><div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${percentage}%` }} /></div>
)

export default function OverviewTab({ stats, pending, newUsers, analytics, onUser, onReports }: {
  stats: { users: number; rooms: number; messages: number }
  pending: number
  newUsers: User[]
  analytics: Analytics
  onUser: (id: number) => void
  onReports: () => void
}) {
  const t = useTranslations('Dashboard')
  const tl = useTranslations('Languages')
  const locale = useLocale()
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })
  const most = Math.max(...analytics.messagesPerRoom.map(r => r.message_count), 1)
  const written = Math.max(analytics.languageStats.reduce((sum, l) => sum + l.message_count, 0), 1)
  const nothing = <p className="text-sm text-[var(--text2)]">{t('overview.noData')}</p>

  return (
    <div className="space-y-4">
      {pending > 0 && (
        <div className="panel p-4 flex flex-wrap items-center justify-between gap-3 border-[var(--danger)]">
          <p className="flex items-center gap-2 font-semibold"><FlagIcon size={20} weight="fill" className="text-[var(--danger)]" /> {t('overview.pending', { count: pending })}</p>
          <button onClick={onReports} className="btn btn-primary">{t('overview.review')}</button>
        </div>
      )}
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {([
          ['users', stats.users, UsersIcon, 'tone-primary'], ['newUsers', newUsers.length, UserPlusIcon, 'tone-success'],
          ['rooms', stats.rooms, HashIcon, 'tone-info'], ['messages', stats.messages, ChatCircleIcon, 'tone-warning'],
        ] as const).map(([name, value, Icon, tone]) => (
          <div key={name} className={`panel p-4 grid grid-cols-[auto_1fr] gap-x-3 items-center ${tone}`}>
            <dt className="row-start-2 col-start-2 text-sm text-[var(--text2)]">{t(`overview.${name}`)}</dt>
            <dd className="contents text-2xl font-bold leading-tight"><Icon size={28} weight="fill" className="row-span-2 text-[var(--tone)] max-[419px]:hidden" /><span className="row-start-1 col-start-2">{value.toLocaleString(locale)}</span></dd>
          </div>
        ))}
      </dl>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        {newUsers.length > 0 && (
          <Panel title={t('overview.newUsersTitle')}>
            <ul>
              {newUsers.slice(0, 8).map(u => (
                <li key={u.id}>
                  <button onClick={() => onUser(u.id)} className="w-full flex items-center gap-2.5 p-2 -mx-2 rounded-xl text-left cursor-pointer hover:bg-[var(--surface2)]">
                    <Avatar id={u.id} name={u.name} image={u.image} size={32} />
                    <span className="flex-1 min-w-0 truncate text-sm font-semibold">{u.name}</span>
                    <span className="text-sm text-[var(--text2)]">{format.relativeTime(new Date(u.created_at), now)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        <Panel title={t('overview.activeUsersTitle')}>
          <dl className="grid grid-cols-[1fr_auto] gap-y-2.5 text-sm">
            {(['24h', '7d', '30d'] as const).map(period => (
              <div key={period} className="contents"><dt className="text-[var(--text2)]">{t(`overview.period${period}`)}</dt><dd className="font-semibold">{t('overview.usersCount', { count: analytics.activeUsersTimeline[period] || 0 })}</dd></div>
            ))}
          </dl>
        </Panel>
        <Panel title={t('overview.topUsersTitle')}>
          {analytics.topUsers.length ? (
            <ol className="space-y-2.5 text-sm">
              {analytics.topUsers.slice(0, 10).map((u, i) => (
                <li key={u.id} className="flex gap-3"><span className="w-5 font-bold text-[var(--text3)]">{i + 1}</span><span className="flex-1 min-w-0 truncate">{u.name}</span><span className="font-semibold">{t('overview.msgsShort', { count: u.message_count })}</span></li>
              ))}
            </ol>
          ) : nothing}
        </Panel>
        <Panel title={t('overview.messagesPerRoomTitle')}>
          {analytics.messagesPerRoom.length ? (
            <ul className="space-y-3 text-sm">
              {analytics.messagesPerRoom.slice(0, 10).map(r => (
                <li key={r.id}><div className="flex justify-between gap-3"><span className="min-w-0 truncate">{r.name}</span><span className="flex-shrink-0 font-semibold">{t('overview.msgsShort', { count: r.message_count })}</span></div><Bar percentage={r.message_count / most * 100} /></li>
              ))}
            </ul>
          ) : nothing}
        </Panel>
        <Panel title={t('overview.languageDistributionTitle')}>
          {analytics.languageStats.length ? (
            <ul className="space-y-3 text-sm">
              {analytics.languageStats.map(l => {
                const known = LANGUAGES.find(code => code === l.language)
                const percentage = Math.round(l.message_count / written * 100)
                return (
                  <li key={l.language}><div className="flex justify-between gap-3"><span className="flex items-center gap-2"><Flag code={l.language} /> {known ? tl(known) : t('overview.noLang')}</span><span className="font-semibold">{t('overview.messagesPct', { count: l.message_count, pct: percentage })}</span></div><Bar percentage={percentage} /></li>
                )
              })}
            </ul>
          ) : nothing}
        </Panel>
      </div>
    </div>
  )
}
