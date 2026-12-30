import { BookmarkSimpleIcon, ChatCircleIcon, CheckIcon, CrownIcon, FileTextIcon, FlameIcon, GlobeIcon, HashIcon, TagIcon, TrophyIcon } from '@phosphor-icons/react'
import { useLocale, useTranslations } from 'next-intl'
import Flag, { LANGUAGES } from '@/components/ui/flag'
import { Link } from '@/i18n/routing'
import { SHOW_PLANS } from '@/lib/constants/routes'
import type { SessionUser } from '@/lib/types/user'
import { Bar, Card, Figure, type Achievement, type Stats } from './shared'

export interface Membership { tier: string; plan_name: string; expires_at: string | null }
export const paid = (m?: Membership) => !!m?.tier && !['free', 'basic'].includes(m.tier)

export default function Overview({ me, stats, achievements, membership }: { me: SessionUser; stats?: Stats; achievements: Achievement[]; membership?: Membership }) {
  const t = useTranslations('ProfilePage')
  const tl = useTranslations('Languages')
  const ta = useTranslations('Achievements')
  const locale = useLocale()
  const earned = achievements.filter(a => a.earned)
  const language = (code: string) => {
    const known = LANGUAGES.find(l => l === code)
    return known ? <><Flag code={known} /> {tl(known)}</> : t('empty')
  }

  return (
    <>
      {stats && (
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3">
          <Figure icon={ChatCircleIcon} tone="tone-primary" value={stats.messages_sent} label={t('stats.totalMessages')} />
          <Figure icon={FlameIcon} tone="tone-warning" value={stats.streak} label={t('stats.streakDays')} />
          <Figure icon={CheckIcon} tone="tone-success" value={stats.corrections_given} label={t('stats.correctionsTotal')} />
          <Figure icon={BookmarkSimpleIcon} tone="tone-info" value={stats.unique_words_this_week} label={t('stats.uniqueWordsTotal')} />
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <Card icon={FileTextIcon} title={t('sections.bio')}>
          <p className="text-sm leading-relaxed whitespace-pre-line break-words text-[var(--text2)]">{me.bio || t('bio.empty')}</p>
        </Card>
        <Card icon={GlobeIcon} title={t('sections.languages')}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
            {[
              [t('langs.native'), language(me.nativelang)],
              [t('langs.target'), language(me.targetLang)],
              [t('langs.level'), me.level || t('empty')],
              [t('sections.location'), me.country || t('empty')],
            ].map(([label, value], i) => (
              <div key={i} className="contents"><dt className="text-[var(--text2)]">{label}</dt><dd className="flex items-center gap-2 font-semibold break-words min-w-0">{value}</dd></div>
            ))}
          </dl>
        </Card>
        <Card icon={TagIcon} title={t('sections.interests')}>
          {me.interests.length > 0
            ? <ul className="flex flex-wrap gap-2">{me.interests.map(tag => <li key={tag} className="tag tone-primary">{tag}</li>)}</ul>
            : <p className="text-sm text-[var(--text2)]">{t('interests.noInterests')}</p>}
        </Card>
        <Card icon={TrophyIcon} title={t('achievements.title')}>
          {earned.length > 0 ? (
            <ul className="flex flex-wrap gap-4">
              {earned.slice(0, 6).map(a => (
                <li key={a.id} className="w-20 text-center">
                  <span aria-hidden="true" className="w-14 h-14 mx-auto mb-1.5 rounded-full flex items-center justify-center text-2xl bg-[var(--primary-light)]">{a.icon}</span>
                  <span className="text-xs font-semibold">{ta(`${a.id}.name` as 'first_message.name')}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-[var(--text2)]">{t('achievements.noAchievements')}</p>}
        </Card>
        {!!stats?.favorite_rooms?.length && (
          <Card icon={HashIcon} title={t('overview.favoriteRooms')}>
            <ul className="space-y-2.5">
              {stats.favorite_rooms.slice(0, 5).map(room => (
                <li key={room.name} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{room.name}</span>
                  <span className="tag flex-shrink-0">{t('overview.msgs', { count: room.message_count })}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {!!stats?.languages_stats?.length && (
          <Card icon={GlobeIcon} title={t('overview.languagesPracticed')}>
            <div className="space-y-3"><PracticedLanguages list={stats.languages_stats} /></div>
          </Card>
        )}
      </div>
      {SHOW_PLANS && membership && (
        <Card icon={CrownIcon} title={t('membership.title')}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{paid(membership) ? membership.plan_name || membership.tier : t('membership.freeTier')}</p>
              <p className="text-sm text-[var(--text2)]">
                {membership.expires_at ? t('membership.expiresAt', { date: new Date(membership.expires_at).toLocaleDateString(locale) }) : !paid(membership) && t('membership.upgradeHint')}
              </p>
            </div>
            {paid(membership) ? <span className="tag tone-success">{t('membership.active')}</span> : <Link href="/membership" className="btn btn-primary">{t('membership.upgrade')}</Link>}
          </div>
        </Card>
      )}
    </>
  )
}

/** The API sends codes: es, en, pt, or anything else for rooms without a language. */
export function PracticedLanguages({ list }: { list: Stats['languages_stats'] }) {
  const tl = useTranslations('Languages')
  const t = useTranslations('ProfilePage')
  return list.map(({ language, percentage }) => {
    const known = LANGUAGES.find(l => l === language)
    return <Bar key={language} label={known ? tl(known) : t('overview.otherLanguage')} value={`${Math.round(percentage)} %`} percentage={percentage} />
  })
}
