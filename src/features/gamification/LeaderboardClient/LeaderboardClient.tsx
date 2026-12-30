'use client'
import { CircleNotchIcon } from '@phosphor-icons/react'
import { useLocale, useTranslations } from 'next-intl'
import PageHeader from '@/components/page-header'
import Avatar from '@/components/ui/avatar'
import { useApi } from '@/lib/hooks/use-api'
import { useSession } from '@/lib/session'

interface Entry { id: number; name: string; image: string; xp: number; level: number }

const PODIUM = [
  { rank: 2, style: 'h-20 bg-[#FFB170] text-[#130F54]' },
  { rank: 1, style: 'h-28 bg-[#6C4DE6] text-white' },
  { rank: 3, style: 'h-15 bg-[#FFC531] text-[#130F54]' },
]

export default function LeaderboardClient() {
  const t = useTranslations('LeaderboardPage')
  const locale = useLocale()
  const me = useSession().data?.user.id
  const { data: entries, error, reload } = useApi<Entry[]>('/api/leaderboard')

  return (
    <div className="max-w-3xl mx-auto px-4 pt-10 pb-16">
      <PageHeader image="leaderboard" title={t('title')} subtitle={t('subtitle')} />
      {error ? (
        <div role="alert" className="panel py-12 px-4 text-center">
          <p className="mb-4 text-[var(--text2)]">{t('error')}</p>
          <button onClick={reload} className="btn btn-primary">{t('retry')}</button>
        </div>
      ) : !entries ? <CircleNotchIcon size={32} className="animate-spin mx-auto my-16 text-[var(--primary-text)]" />
        : entries.length === 0 ? <p className="panel py-12 px-4 text-center text-[var(--text2)]">{t('empty')}</p> : <>
          {entries.length >= 3 && (
            // The table under it says the same
            <div aria-hidden="true" className="rise grid grid-cols-3 gap-2 max-w-md mx-auto items-end">
              {PODIUM.map(({ rank, style }) => {
                const entry = entries[rank - 1]
                return (
                  <div key={rank} className="text-center min-w-0">
                    <Avatar id={entry.id} name={entry.name} image={entry.image} size={rank === 1 ? 96 : 64} className="mx-auto mb-2 ring-4 ring-[var(--surface)]" />
                    <p className="text-sm font-semibold truncate">{entry.name}</p>
                    <p className="text-xs mb-2 text-[var(--text2)]">{t('xpValue', { xp: entry.xp.toLocaleString(locale) })}</p>
                    <div className={`rounded-t-2xl flex items-center justify-center text-4xl font-extrabold ${style}`} style={{ fontFamily: 'var(--font-display)' }}>{rank}</div>
                  </div>
                )
              })}
            </div>
          )}
          <div className="panel overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[var(--surface2)] text-[var(--text2)]">
                <tr>
                  <th scope="col" className="w-12 px-3 sm:px-4 py-2.5 text-left font-semibold"><span aria-hidden="true">#</span><span className="sr-only">{t('rank')}</span></th>
                  <th scope="col" className="px-2 py-2.5 text-left font-semibold">{t('user')}</th>
                  <th scope="col" className="px-2 py-2.5 text-right font-semibold">{t('level')}</th>
                  <th scope="col" className="px-3 sm:px-4 py-2.5 text-right font-semibold">{t('xp')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {entries.map((entry, i) => (
                  <tr key={entry.id} className={entry.id === me ? 'bg-[var(--primary-light)]' : undefined}>
                    <td className="px-3 sm:px-4 py-3 font-bold text-[var(--text2)]">{i + 1}</td>
                    <th scope="row" className="px-2 py-3 text-left max-w-0 w-full">
                      <span className="flex items-center gap-2.5">
                        <Avatar id={entry.id} name={entry.name} image={entry.image} size={36} />
                        <span className="truncate font-semibold">{entry.name}</span>
                        {entry.id === me && <span className="tag tone-primary">{t('you')}</span>}
                      </span>
                    </th>
                    <td className="px-2 py-3 text-right">{entry.level}</td>
                    <td className="px-3 sm:px-4 py-3 text-right font-bold whitespace-nowrap">{entry.xp.toLocaleString(locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>}
    </div>
  )
}
