'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ChartBarIcon, CircleNotchIcon, CrownIcon, LockIcon, PencilSimpleIcon, TrophyIcon, UserIcon, UsersIcon } from '@phosphor-icons/react'
import Avatar from '@/components/ui/avatar'
import { Tab, TabPanel, Tabs } from '@/components/ui/tabs'
import { apiFetch } from '@/lib/api/client'
import { useApi } from '@/lib/hooks/use-api'
import { useSession } from '@/lib/session'
import { toast } from '@/lib/toast'
import type { SessionUser } from '@/lib/types/user'
import Account from './Account'
import Achievements from './Achievements'
import Connections from './Connections'
import EditProfile from './EditProfile'
import Overview, { paid, type Membership } from './Overview'
import Statistics from './Statistics'
import type { Achievement, Stats } from './shared'

const TABS = [
  ['overview', UserIcon], ['achievements', TrophyIcon], ['stats', ChartBarIcon], ['connections', UsersIcon], ['privacy', LockIcon],
] as const

export default function ProfileClient() {
  const { data: session } = useSession()
  return session
    ? <Profile me={session.user} />
    : <div className="min-h-[60vh] flex items-center justify-center"><CircleNotchIcon size={32} className="animate-spin text-[var(--primary-text)]" /></div>
}

function Profile({ me }: { me: SessionUser }) {
  const t = useTranslations('ProfilePage')
  const locale = useLocale()
  const { update } = useSession()
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('overview')
  const [editing, setEditing] = useState(false)

  const user = `/api/users/${me.id}`
  const { data: stats } = useApi<Stats>(`${user}/stats`)
  const { data: xp } = useApi<{ xp: number; level: number }>(`${user}/xp`)
  const { data: achievements = [] } = useApi<Achievement[]>('/api/achievements')
  const { data: membership } = useApi<Membership>('/api/memberships/my')
  const progress = xp ? Math.min(100, xp.xp - (xp.level - 1) * 100) : 0 // 100 XP each level

  const save = async (changes: Partial<SessionUser>, message = t('toast.saved')) => {
    const res = await apiFetch('/api/updateuser', { method: 'PUT', body: JSON.stringify({ id: me.id, ...changes }) }).catch(() => null)
    if (!res?.ok) {
      toast.error(t('toast.error'))
      return false
    }
    await update()
    toast.success(message)
    return true
  }

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-12">
      <div className="relative h-40 sm:h-48 rounded-3xl overflow-hidden bg-[#6C4DE6]">
        {me.cover_image
          ? <img src={me.cover_image} alt="" className="w-full h-full object-cover" />
          : (
            <svg aria-hidden="true" viewBox="0 0 1000 224" preserveAspectRatio="xMaxYMid slice" className="w-full h-full" fill="none">
              <path d="M560 280C600 150 700 190 760 110S700-10 670 60 830 170 1040 10" stroke="#FF6B00" strokeWidth="30" strokeLinecap="round" />
            </svg>
          )}
      </div>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3 px-2 sm:px-6 mb-6">
        <Avatar id={me.id} name={me.name} image={me.image} size={112} className="relative -mt-14 border-4 border-[var(--bg)]" />
        <div className="flex-1 min-w-56 pt-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight break-words">{me.name}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            {me.isAdmin && <span className="tag tone-primary">{t('adminBadge')}</span>}
            {me.level && <span className="tag tone-info">{me.level}</span>}
            {!me.is_public && <span className="tag"><LockIcon size={12} />{t('privacy.privateBadge')}</span>}
            {paid(membership) && <span className="tag tone-warning"><CrownIcon size={12} />{membership?.plan_name || membership?.tier}</span>}
            <span className="text-sm text-[var(--text2)]">{t('since', { date: new Date(me.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long' }) })}</span>
          </div>
        </div>
        {!editing && <button onClick={() => setEditing(true)} className="btn btn-primary"><PencilSimpleIcon size={16} /> {t('editButton')}</button>}
      </div>

      {editing ? <EditProfile me={me} onSave={save} onClose={() => setEditing(false)} /> : <>
        {xp && (
          <div className="mb-6">
            <div className="flex flex-wrap justify-between gap-x-4 text-sm mb-1.5 text-[var(--text2)]">
              <span className="font-bold text-[var(--text)]">{t('achievements.level', { level: xp.level })} · {t('achievements.xpProgress', { xp: xp.xp.toLocaleString(locale) })}</span>
              <span>{t('achievements.xpToNext', { remaining: 100 - progress })}</span>
            </div>
            <div aria-hidden="true" className="h-2.5 rounded-full overflow-hidden bg-[var(--surface3)]"><div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${progress}%` }} /></div>
          </div>
        )}
        <Tabs label={t('sectionsLabel')} className="mb-6">
          {TABS.map(([id, Icon]) => <Tab key={id} name={id} selected={tab === id} onSelect={() => setTab(id)}><Icon size={16} /> {t(`tabs.${id}`)}</Tab>)}
        </Tabs>
        <TabPanel name={tab} className="space-y-4">
          {tab === 'overview' && <Overview me={me} stats={stats} achievements={achievements} membership={membership} />}
          {tab === 'achievements' && <Achievements achievements={achievements} />}
          {tab === 'stats' && <Statistics user={user} stats={stats} />}
          {tab === 'connections' && <Connections user={user} />}
          {tab === 'privacy' && <Account me={me} save={save} />}
        </TabPanel>
      </>}
    </div>
  )
}
