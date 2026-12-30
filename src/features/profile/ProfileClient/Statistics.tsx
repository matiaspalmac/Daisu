import { BookOpenIcon, BookmarkSimpleIcon, CalendarDotsIcon, ChartBarIcon, ChatCircleIcon, CircleNotchIcon, FlameIcon, TextAaIcon, TextAlignLeftIcon } from '@phosphor-icons/react'
import { useLocale, useTranslations } from 'next-intl'
import { useApi } from '@/lib/hooks/use-api'
import { PracticedLanguages } from './Overview'
import { Card, Figure, type Stats } from './shared'

interface Day { date: string; count: number }
interface Week { week: string; messages: number; words_added: number }
interface Digest {
  messages: { current: number; change_pct: number }
  words_added: number
  streak: number
  top_room: { name: string } | null
  languages: Stats['languages_stats']
}

export default function Statistics({ user, stats }: { user: string; stats?: Stats }) {
  const t = useTranslations('ProfilePage.statsTab')
  const { data: activity, error } = useApi<{ days: Day[]; weeks: Week[]; digest: Digest }>(`${user}/activity`)

  if (error) return <p role="alert" className="py-12 text-center text-sm text-[var(--danger)]">{t('error')}</p>
  if (!activity) return <CircleNotchIcon size={28} className="animate-spin mx-auto my-12 text-[var(--primary-text)]" />
  const { days, weeks, digest } = activity
  const pct = digest.messages.change_pct

  return (
    <>
      {stats && (
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-3">
          <Figure icon={ChatCircleIcon} tone="tone-primary" value={stats.messages_sent} label={t('messagesSent')} />
          <Figure icon={TextAaIcon} tone="tone-info" value={stats.words_sent} label={t('wordsSent')} />
          <Figure icon={FlameIcon} tone="tone-warning" value={stats.streak} label={t('streak')} />
          <Figure icon={BookOpenIcon} tone="tone-success" value={stats.unique_words_this_week} label={t('uniqueWords')} />
          <Figure icon={TextAlignLeftIcon} tone="tone-primary" value={stats.longest_sentence_words} label={t('longestSentence')} />
          <Figure icon={BookmarkSimpleIcon} tone="tone-info" value={digest.words_added} label={t('vocabThisWeek')} />
        </div>
      )}
      <Card icon={ChartBarIcon} title={t('weeklyDigest')}>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2.5 text-sm">
          <dt className="text-[var(--text2)]">{t('messagesThisWeek')}</dt>
          <dd className="text-right font-semibold">{digest.messages.current} <span className={`ml-1 tag ${pct < 0 ? 'tone-danger' : 'tone-success'}`}>{pct > 0 ? '+' : ''}{pct} %</span></dd>
          {digest.top_room && <><dt className="text-[var(--text2)]">{t('mostActiveRoom')}</dt><dd className="text-right font-semibold break-words">{digest.top_room.name}</dd></>}
        </dl>
        {digest.languages.length > 0 && (
          <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">{t('languageDistribution')}</h3><PracticedLanguages list={digest.languages} /></div>
        )}
      </Card>
      <Card icon={CalendarDotsIcon} title={t('heatmapTitle')}><Heatmap days={days} /></Card>
      {weeks.length > 0 && <Card icon={ChartBarIcon} title={t('progressTitle')}><Progress weeks={weeks} /></Card>}
    </>
  )
}

const DAY = 86_400_000
const SHADES = ['var(--surface3)', ...[35, 60, 80, 100].map(p => `color-mix(in srgb, var(--primary-text) ${p}%, var(--surface3))`)]

/** One square for each day of the last year, a column for each week. */
function Heatmap({ days }: { days: Day[] }) {
  const t = useTranslations('ProfilePage.statsTab')
  const locale = useLocale()
  const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const counts = new Map(days.map(d => [d.date, d.count]))
  const max = Math.max(...counts.values(), 1)
  const today = new Date().setUTCHours(0, 0, 0, 0) // the API counts by UTC days
  const start = today - 364 * DAY
  const first = start - new Date(start).getUTCDay() * DAY // the Sunday of that week
  const weeks = Array.from({ length: Math.ceil((today - first + DAY) / (7 * DAY)) }, (_, w) => first + w * 7 * DAY)
  const total = days.reduce((sum, d) => sum + d.count, 0)

  return (
    <>
      <p className="text-sm mb-3 text-[var(--text2)]">{t('heatmapSummary', { total, days: days.filter(d => d.count > 0).length })}</p>
      <div className="overflow-x-auto pb-2" tabIndex={0} role="img" aria-label={t('heatmapSummary', { total, days: days.filter(d => d.count > 0).length })}>
        <div className="flex gap-[3px] w-max">
          {weeks.map((week, w) => {
            const name = month.format(week)
            return (
              <div key={week} className="flex flex-col gap-[3px] w-3">
                <span className="h-4 text-xs leading-4 whitespace-nowrap text-[var(--text2)]">{w < weeks.length - 2 && w > 0 && name !== month.format(week - 7 * DAY) ? name : ''}</span>
                {[0, 1, 2, 3, 4, 5, 6].map(d => {
                  const time = week + d * DAY
                  if (time < start || time > today) return <span key={d} className="w-3 h-3" />
                  const date = new Date(time).toISOString().slice(0, 10)
                  const count = counts.get(date) ?? 0
                  return <span key={d} title={`${date}: ${count}`} className="w-3 h-3 rounded-[3px]" style={{ background: SHADES[Math.ceil(count / max * 4)] }} />
                })}
              </div>
            )
          })}
        </div>
      </div>
      <p aria-hidden="true" className="flex items-center gap-1 mt-2 text-xs text-[var(--text2)]">
        {t('less')} {SHADES.map(shade => <span key={shade} className="w-3 h-3 rounded-[3px]" style={{ background: shade }} />)} {t('more')}
      </p>
    </>
  )
}

function Progress({ weeks }: { weeks: Week[] }) {
  const t = useTranslations('ProfilePage.statsTab')
  const max = Math.max(...weeks.flatMap(w => [w.messages, w.words_added]), 1)
  const name = (w: Week) => w.week.split('-')[1]
  return (
    <>
      <div aria-hidden="true">
        <p className="flex flex-wrap gap-4 mb-4 text-sm text-[var(--text2)]">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[var(--primary-text)]" />{t('messages')}</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[var(--accent)]" />{t('vocabulary')}</span>
        </p>
        <div className="flex gap-1 sm:gap-2 h-32 border-b border-[var(--border)]">
          {weeks.map(w => (
            <div key={w.week} title={`${name(w)}: ${w.messages} / ${w.words_added}`} className="flex-1 flex items-end justify-center gap-0.5">
              <span className="flex-1 max-w-3 rounded-t bg-[var(--primary-text)]" style={{ height: `${w.messages / max * 100}%` }} />
              <span className="flex-1 max-w-3 rounded-t bg-[var(--accent)]" style={{ height: `${w.words_added / max * 100}%` }} />
            </div>
          ))}
        </div>
        <div className="flex gap-1 sm:gap-2 mt-1">{weeks.map(w => <span key={w.week} className="flex-1 text-center text-xs text-[var(--text2)]">{name(w).replace(/^W/, '')}</span>)}</div>
      </div>
      <table className="sr-only">
        <caption>{t('progressTitle')}</caption>
        <thead><tr><th>{t('week')}</th><th>{t('messages')}</th><th>{t('vocabulary')}</th></tr></thead>
        <tbody>{weeks.map(w => <tr key={w.week}><th>{w.week}</th><td>{w.messages}</td><td>{w.words_added}</td></tr>)}</tbody>
      </table>
    </>
  )
}
