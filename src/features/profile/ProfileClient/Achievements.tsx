import { useState } from 'react'
import { CheckIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { useLocale, useTranslations } from 'next-intl'
import type { Achievement } from './shared'

const CATEGORIES = ['all', 'chat', 'streak', 'vocabulary', 'social', 'special'] as const

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
  const t = useTranslations('ProfilePage.achievements')
  const ta = useTranslations('Achievements')
  const locale = useLocale()
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('all')
  const shown = achievements.filter(a => category === 'all' || a.category === category)

  return (
    <>
      <div role="group" aria-label={t('show')} className="flex flex-wrap gap-2">
        {CATEGORIES.map(c => <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className="chip">{t(`categories.${c}`)}</button>)}
      </div>
      <p className="text-sm text-[var(--text2)]">{t('count', { earned: achievements.filter(a => a.earned).length, total: achievements.length })}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {shown.map(a => (
          <li key={a.id} className={`panel p-4 flex items-start gap-3 ${a.earned ? 'border-[var(--primary-text)]' : ''}`}>
            <span aria-hidden="true" className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${a.earned ? 'bg-[var(--primary-light)]' : 'bg-[var(--surface2)] grayscale opacity-60'}`}>{a.icon}</span>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold">{ta(`${a.id}.name` as 'first_message.name')}</h3>
              <p className="text-sm mb-2 text-[var(--text2)]">{ta(`${a.id}.description` as 'first_message.description')}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag tone-primary">{t('xpReward', { xp: a.xp_reward })}</span>
                {a.earned
                  ? <span className="tag tone-success"><CheckIcon size={12} weight="bold" />{a.earned_at ? t('earnedOn', { date: new Date(a.earned_at).toLocaleDateString(locale) }) : t('earned')}</span>
                  : <span className="tag"><LockSimpleIcon size={12} />{t('locked')}</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="py-12 text-center text-sm text-[var(--text2)]">{t('none')}</p>}
    </>
  )
}
