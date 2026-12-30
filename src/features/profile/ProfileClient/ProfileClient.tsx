/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { useRef, useState } from 'react'
import {
  BellIcon, BookOpenIcon, BookmarkSimpleIcon, CameraIcon, ChartBarIcon, ChatCircleIcon,
  CheckIcon, CircleNotchIcon, CrownIcon, EyeIcon, FileTextIcon, FlameIcon,
  GlobeIcon, HashIcon, HeartIcon, KeyIcon, LockIcon, PaletteIcon,
  PencilSimpleIcon, PlusIcon, StarIcon, TagIcon, TrendDownIcon, TrendUpIcon,
  TrophyIcon, UsersIcon, WarningIcon, XIcon,
} from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import { SHOW_PLANS } from '@/lib/constants/routes';
import Avatar from '@/components/ui/avatar'
import Modal from '@/components/ui/modal'
import { Link } from '@/i18n/routing'
import { apiFetch, uploadImage } from '@/lib/api/client'
import { useApi } from '@/lib/hooks/use-api'
import { useSession } from '@/lib/session'
import { toast } from '@/lib/toast'
import type { SessionUser } from '@/lib/types/user'


const LEVEL_OPTIONS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
const LEVEL_COLORS: Record<string, { bg: string; text: string }> = {
  A1: { bg: '#fca5a520', text: '#ef4444' }, A2: { bg: '#fb923c20', text: '#f97316' },
  B1: { bg: '#fbbf2420', text: '#f59e0b' }, B2: { bg: '#34d39920', text: '#10b981' },
  C1: { bg: '#60a5fa20', text: '#3b82f6' }, C2: { bg: '#a78bfa20', text: '#8b5cf6' },
}
const LANG_OPTS = ['es', 'en', 'pt'] as const
const BUBBLE_COLORS = ['#2d88ff', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#14b8a6'] as const

interface Stats {
  messages_sent: number; words_sent: number; corrections_given: number; streak: number
  unique_words_this_week: number; longest_sentence_words: number
  favorite_rooms: Array<{ name: string; message_count: number }>
  languages_stats: Array<{ language: string; percentage: number }>
}
interface Follower { id: number; name: string; image: string; }
interface MembershipInfo { tier: string; plan_name: string; expires_at: string | null; }

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  category: string
  xp_reward: number
  earned: boolean
  earned_at?: string | null
}

interface XpData {
  xp: number
  level: number
  log: Array<{ id: number; amount: number; reason: string; created_at: string }>
}

interface HeatmapDay { date: string; count: number }
interface ProgressWeek { week: string; messages: number; words_added: number }
interface WeeklyDigest {
  messages: { current: number; change_pct: number }
  words_added: number
  streak: number
  top_room: { name: string } | null
  languages: Array<{ language: string; percentage: number }>
}
interface Activity { days: HeatmapDay[]; weeks: ProgressWeek[]; digest: WeeklyDigest }

type Tab = 'overview' | 'connections' | 'privacy' | 'customization' | 'achievements' | 'stats'

export default function ProfileClient() {
  const { data: session } = useSession()
  return session
    ? <Profile me={session.user} />
    : <div className="min-h-[60vh] flex items-center justify-center"><CircleNotchIcon size={32} className="animate-spin text-[var(--primary-text)]" /></div>
}

function Profile({ me }: { me: SessionUser }) {
  const t = useTranslations('ProfilePage')
  const tAchievements = useTranslations('Achievements')
  const locale = useLocale()
  const { update } = useSession()
  const [tab, setTab] = useState<Tab>('overview')
  const [draft, setDraft] = useState<SessionUser | null>(null) // what is being edited
  const [saving, setSaving] = useState(false)
  const [newInterest, setNewInterest] = useState('')
  const [achievementCategory, setAchievementCategory] = useState<string>('all')
  const [cpLoading, setCpLoading] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteEmailInput, setDeleteEmailInput] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [exportLoading, setExportLoading] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const profile = draft ?? me
  const isEditing = !!draft
  const setProfile = (change: (p: SessionUser) => SessionUser) => setDraft(change(profile))

  const user = `/api/users/${me.id}`
  const { data: stats } = useApi<Stats>(`${user}/stats`)
  const { data: xpData } = useApi<XpData>(`${user}/xp`)
  const { data: achievements = [] } = useApi<Achievement[]>('/api/achievements')
  const { data: membership } = useApi<MembershipInfo>('/api/memberships/my')
  const { data: followers = [] } = useApi<Follower[]>(tab === 'connections' ? `${user}/followers` : null)
  const { data: blockedUsers = [], reload: reloadBlocked } = useApi<Follower[]>(tab === 'connections' ? `${user}/blocked` : null)
  const { data: profileViews = [] } = useApi<Array<{ id: number; name: string; viewed_at: string }>>(tab === 'connections' ? `${user}/profile-views` : null)
  const { data: activity, error: activityError } = useApi<Activity>(tab === 'stats' ? `${user}/activity` : null)

  // Suggestions from locale keys
  const INTEREST_SUGGESTIONS = Array.from({ length: 14 }, (_, i) => t(`interests.s${i}` as any))

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'cover_image') => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error(t('toast.invalidImage'))
    if (file.size > 5 * 1024 * 1024) return toast.error(t('toast.imageTooLarge'))
    try {
      const url = await uploadImage(file, field === 'image' ? 'avatar' : 'cover')
      setDraft(current => ({ ...(current ?? me), [field]: url }))
    } catch {
      toast.error(t('toast.invalidImage'))
    }
  }

  const save = async (changes: Partial<SessionUser>, message: string) => {
    setSaving(true)
    try {
      const res = await apiFetch('/api/updateuser', { method: 'PUT', body: JSON.stringify({ id: me.id, ...changes }) })
      if (!res.ok) throw new Error()
      await update()
      toast.success(message)
      return true
    } catch {
      toast.error(t('toast.error'))
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async () => {
    const { name, image, cover_image, bio, nativelang, targetLang, level, country, interests } = profile
    if (await save({ name, image, cover_image, bio, nativelang, targetLang, level, country, interests }, t('toast.saved'))) setDraft(null)
  }

  const togglePrivacy = () => save({ is_public: !me.is_public }, t(me.is_public ? 'social.private' : 'social.public'))
  const toggleHideOldMessages = () => save({ hide_old_messages: !me.hide_old_messages }, t(me.hide_old_messages ? 'privacy.oldMessagesVisible' : 'privacy.oldMessagesHidden'))

  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const { current, next, confirm } = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (next !== confirm) return toast.error(t('privacy.changePasswordErrorMismatch'))
    setCpLoading(true)
    try {
      const res = await apiFetch('/api/change-password', { method: 'POST', body: JSON.stringify({ currentPassword: current, newPassword: next }) })
      if (res.ok) {
        toast.success(t('privacy.changePasswordSuccess'))
        form.reset()
      } else {
        toast.error(t(res.status < 500 ? 'privacy.changePasswordErrorCurrent' : 'privacy.changePasswordError'))
      }
    } catch {
      toast.error(t('privacy.changePasswordError'))
    } finally {
      setCpLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteEmailInput.trim().toLowerCase() !== me.email.toLowerCase()) return toast.error(t('privacy.deleteAccountEmailMismatch'))
    setDeleteLoading(true)
    try {
      const res = await apiFetch(`/api/deleteuser/${me.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      window.location.assign('/') // the session ended with the account
    } catch {
      toast.error(t('privacy.deleteAccountError'))
      setDeleteLoading(false)
    }
  }

  const handleExportData = async () => {
    setExportLoading(true)
    try {
      const res = await apiFetch(`${user}/export`)
      if (!res.ok) throw new Error()
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = `daisu-data-${me.id}-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('privacy.exportDataSuccess'))
    } catch {
      toast.error(t('privacy.exportDataError'))
    } finally {
      setExportLoading(false)
    }
  }

  const unblockUser = async (userId: number) => {
    const res = await apiFetch(`${user}/unblock`, { method: 'POST', body: JSON.stringify({ blockedUserId: userId }) }).catch(() => null)
    if (!res?.ok) return toast.error(t('toast.error'))
    reloadBlocked()
    toast.success(t('connections.unblocked'))
  }

  const addInterest = (tag: string) => {
    if (!tag.trim() || profile.interests.includes(tag.trim())) return
    setProfile(p => ({ ...p, interests: [...p.interests, tag.trim()] }))
    setNewInterest('')
  }
  const removeInterest = (tag: string) => setProfile(p => ({ ...p, interests: p.interests.filter(i => i !== tag) }))

  const levelColor = LEVEL_COLORS[profile.level] || { bg: 'var(--surface2)', text: 'var(--text2)' }
  const memberSince = new Date(me.created_at).toLocaleDateString(locale, { year: 'numeric', month: 'long' })

  // XP helpers
  const xpLevel = xpData ? xpData.level : 1
  const xpTotal = xpData ? xpData.xp : 0
  const xpInCurrentLevel = xpTotal - (xpLevel - 1) * 100
  const xpToNextLevel = 100 - xpInCurrentLevel
  const xpProgressPct = Math.min(100, xpInCurrentLevel)

  const TABS: Array<{ id: Tab; label: string; icon: React.ElementType }> = [
    { id: 'overview', label: t('tabs.overview'), icon: ChatCircleIcon },
    { id: 'connections', label: t('tabs.connections'), icon: UsersIcon },
    { id: 'privacy', label: t('tabs.privacy'), icon: LockIcon },
    { id: 'customization', label: t('tabs.customization'), icon: PaletteIcon },
    { id: 'achievements', label: t('tabs.achievements'), icon: TrophyIcon },
    { id: 'stats', label: t('tabs.stats'), icon: ChartBarIcon },
  ]

  const filteredAchievements = achievementCategory === 'all'
    ? achievements
    : achievements.filter(a => a.category === achievementCategory)

  const digest = activity?.digest
  const earnedCount = achievements.filter(a => a.earned).length

  return (
    <div className="min-h-screen pb-12 bg-[var(--bg)]">
      <div className="max-w-5xl mx-auto px-4 pt-4">
        <div className="relative mb-20">
          <div className="relative h-52 sm:h-56 rounded-3xl overflow-hidden flex items-end px-5 pb-16 sm:pb-6 sm:pl-48 bg-[#6C4DE6]">
            {profile.cover_image ? (
              <>
                <img src={profile.cover_image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              </>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 1000 224" preserveAspectRatio="xMaxYMid slice" className="hidden sm:block absolute inset-0 w-full h-full" fill="none">
                <path d="M560 280C600 150 700 190 760 110S700-10 670 60 830 170 1040 10" stroke="#FF6B00" strokeWidth="30" strokeLinecap="round" />
              </svg>
            )}
            <div className="relative min-w-0 flex-1 text-white">
              {isEditing
                ? <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className="text-3xl font-bold outline-none border-b-2 w-full max-w-sm text-white border-white bg-transparent" />
                : <h1 className="text-4xl font-extrabold leading-tight truncate">{profile.name}</h1>}
              <div className="flex items-center gap-2 flex-wrap mt-1">
            {profile.isAdmin && <span className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-white text-[#130F54]">{t('adminBadge')}</span>}
            {profile.level && <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold" style={{ background: '#ffffff', color: '#130F54' }}>{profile.level}</span>}
            {!profile.is_public && <span className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-white text-[#130F54]">{t('privacy.privateBadge')}</span>}
            {membership && membership.tier && membership.tier !== 'free' && membership.tier !== 'basic' && (
              <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-bold bg-white text-[#130F54]">
                <CrownIcon size={10} /> {membership.plan_name || membership.tier}
              </span>
            )}
              </div>
            </div>
            <div className="absolute top-4 right-4 flex gap-2">
              {isEditing && (
                <button onClick={() => coverInputRef.current?.click()}
                  className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl font-medium bg-black/60 text-white">
                  <CameraIcon size={13} /> {t('coverChange')}
                </button>
              )}
              <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, 'cover_image')} />
            {isEditing ? (
              <>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[var(--primary)]">
                  <CheckIcon size={14} /> {t('saveButton')}
                </button>
                <button onClick={() => setDraft(null)} aria-label={t('privacy.deleteAccountCancelButton')} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm bg-[var(--surface)] border border-[var(--border)] text-[var(--text2)]">
                  <XIcon size={14} />
                </button>
              </>
            ) : (
              <button onClick={() => setDraft(me)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]">
                <PencilSimpleIcon size={14} /> {t('editButton')}
              </button>
            )}
            </div>
          </div>
          <div className="absolute left-5 sm:left-6 -bottom-14">
            <Avatar name={profile.name} image={profile.image} size={112} className="border-4 border-[var(--surface)]" />
            {isEditing && (
              <button onClick={() => avatarInputRef.current?.click()} aria-label={t('editButton')}
                className="absolute bottom-1 right-1 w-9 h-9 rounded-full flex items-center justify-center bg-[var(--primary)] border-2 border-[var(--bg)]">
                <CameraIcon size={15} className="text-white" />
              </button>
            )}
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, 'image')} />
          </div>
          <div className="absolute -bottom-9 left-36 sm:left-48 right-0 flex flex-wrap items-center gap-x-3 text-xs text-[var(--text2)]">
            <span>{t('since', { date: memberSince })}</span>
          </div>
        </div>

        {/* XP */}
        {xpData && (
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-1.5 text-[var(--text2)]">
              <span className="font-bold text-[var(--text)]">{t('achievements.level', { level: xpLevel })} · {t('achievements.xpProgress', { xp: xpTotal.toLocaleString() })}</span>
              <span>{t('achievements.xpToNext', { remaining: xpToNextLevel })}</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden bg-[var(--surface3)]">
              <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${xpProgressPct}%` }} />
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
                tab === t.id
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                  : 'bg-[var(--surface)] text-[var(--text2)] border-[var(--border)]'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-4">
            {/* Stats cards */}
            {stats && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {[
                  { icon: ChatCircleIcon, color: 'var(--primary-text)', value: stats.messages_sent || 0, label: t('stats.totalMessages') },
                  { icon: FlameIcon, color: '#F56200', value: stats.streak || 0, label: t('stats.streakDays') },
                  { icon: CheckIcon, color: '#10b981', value: stats.corrections_given || 0, label: t('stats.correctionsTotal') },
                  { icon: BookmarkSimpleIcon, color: '#e0a100', value: stats.unique_words_this_week || 0, label: t('stats.uniqueWordsTotal') },
                ].map(({ icon: Icon, color, value, label }) => (
                  <div key={label} className="flex items-center gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                    <Icon size={32} weight="fill" color={color} className="flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-2xl font-bold leading-tight text-[var(--text)]">{value}</p>
                      <p className="text-xs text-[var(--text2)]">{label}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {earnedCount > 0 && (
              <FieldCard icon={<TrophyIcon size={15} />} label={t('achievements.title')}>
                <div className="flex flex-wrap gap-4">
                  {achievements.filter(a => a.earned).slice(0, 6).map(a => (
                    <div key={a.id} className="w-24 text-center">
                      <div className="w-16 h-16 mx-auto mb-1.5 rounded-full flex items-center justify-center text-3xl bg-[var(--primary-light)] border-4 border-white shadow-md">{a.icon}</div>
                      <p className="text-xs font-semibold text-[var(--text)]">{tAchievements(`${a.id}.name` as 'first_message.name')}</p>
                    </div>
                  ))}
                </div>
              </FieldCard>
            )}

            {/* Membership */}
            {SHOW_PLANS && membership && (
              <FieldCard icon={<CrownIcon size={15} />} label={t('membership.title')}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {membership.tier === 'free' || membership.tier === 'basic'
                        ? t('membership.freeTier')
                        : membership.plan_name || membership.tier}
                    </p>
                    {membership.expires_at && (
                      <p className="text-xs mt-0.5 text-[var(--text3)]">
                        {t('membership.expiresAt', { date: new Date(membership.expires_at).toLocaleDateString(locale) })}
                      </p>
                    )}
                    {(!membership.tier || membership.tier === 'free' || membership.tier === 'basic') && (
                      <p className="text-xs mt-0.5 text-[var(--text3)]">{t('membership.upgradeHint')}</p>
                    )}
                  </div>
                  {(membership.tier === 'free' || membership.tier === 'basic' || !membership.tier) ? (
                    <Link href="/membership" className="text-xs px-3 py-1.5 rounded-lg font-semibold text-white bg-[var(--primary)]">
                      {t('membership.upgrade')}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-bold bg-[#f59e0b20] text-[#f59e0b]">
                      <CrownIcon size={11} /> {t('membership.active')}
                    </span>
                  )}
                </div>
              </FieldCard>
            )}

            {/* Favorite Rooms */}
            {stats?.favorite_rooms && stats.favorite_rooms.length > 0 && (
              <FieldCard icon={<span>🏠</span>} label={t('overview.favoriteRooms')}>
                <div className="space-y-2">
                  {stats.favorite_rooms.slice(0, 5).map((room, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-[var(--text2)]">{room.name}</span>
                      <span className="text-xs px-2 py-1 rounded-lg bg-[var(--primary-light)] text-[var(--primary-text)]">{t('overview.msgs', { count: room.message_count })}</span>
                    </div>
                  ))}
                </div>
              </FieldCard>
            )}

            {/* Languages Stats */}
            {stats?.languages_stats && stats.languages_stats.length > 0 && (
              <FieldCard icon={<GlobeIcon size={15} />} label={t('overview.languagesPracticed')}>
                <div className="space-y-2">
                  {stats.languages_stats.map((lang, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-xs mb-1 text-[var(--text2)]">
                        <span>{lang.language}</span>
                        <span>{Math.round(lang.percentage)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden bg-[var(--surface2)]">
                        <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${lang.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </FieldCard>
            )}

            {/* Bio */}
            <FieldCard icon={<FileTextIcon size={15} />} label={t('sections.bio')}>
              {isEditing
                ? <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} rows={3} placeholder={t('bio.placeholder')} className="w-full resize-none outline-none text-sm p-2 rounded-lg bg-[var(--surface2)] border border-[var(--border)] text-[var(--text)]" />
                : <p className="text-sm" style={{ color: profile.bio ? 'var(--text2)' : 'var(--text3)' }}>{profile.bio || t('bio.empty')}</p>}
            </FieldCard>

            {/* Interests */}
            <FieldCard icon={<TagIcon size={15} />} label={t('sections.interests')}>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {profile.interests.map(tag => (
                  <span key={tag} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[var(--primary-light)] text-[var(--primary-text)]">
                    #{tag}
                    {isEditing && <button onClick={() => removeInterest(tag)} className="ml-0.5 opacity-60 hover:opacity-100"><XIcon size={10} /></button>}
                  </span>
                ))}
                {profile.interests.length === 0 && !isEditing && <p className="text-sm text-[var(--text3)]">{t('interests.noInterests')}</p>}
              </div>
              {isEditing && (
                <>
                  <div className="flex gap-2 mb-2">
                    <input value={newInterest} onChange={e => setNewInterest(e.target.value)} placeholder={t('interests.add')}
                      onKeyDown={e => e.key === 'Enter' && addInterest(newInterest)}
                      className="flex-1 px-3 py-1.5 rounded-lg text-xs outline-none bg-[var(--surface2)] border border-[var(--border)] text-[var(--text)]" />
                    <button onClick={() => addInterest(newInterest)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[var(--primary)]">
                      <PlusIcon size={13} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {INTEREST_SUGGESTIONS.filter(s => !profile.interests.includes(s)).slice(0, 8).map(s => (
                      <button key={s} onClick={() => addInterest(s)} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface2)] text-[var(--text3)] border border-[var(--border)]">+{s}</button>
                    ))}
                  </div>
                </>
              )}
            </FieldCard>
          </div>
        )}

        {/* CONNECTIONS TAB */}
        {tab === 'connections' && (
          <div className="space-y-4">
            {/* Followers */}
            <FieldCard icon={<HeartIcon size={15} />} label={t('connections.followers', { count: followers.length })}>
              {followers.length === 0 ? (
                <p className="text-sm text-[var(--text3)]">{t('connections.noFollowers')}</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {followers.map(f => (
                    <div key={f.id} className="p-2 rounded-lg text-center bg-[var(--surface2)]">
                      <Avatar name={f.name} image={f.image} size={48} className="mx-auto mb-1" />
                      <p className="text-xs font-semibold truncate text-[var(--text)]">{f.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </FieldCard>

            {/* Blocked Users */}
            {blockedUsers.length > 0 && (
              <FieldCard icon={<WarningIcon size={15} />} label={t('connections.blockedUsers', { count: blockedUsers.length })}>
                <div className="space-y-2">
                  {blockedUsers.map(u => (
                    <div key={u.id} className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface2)]">
                      <div className="flex items-center gap-2">
                        <Avatar name={u.name} image={u.image} size={32} />
                        <span className="text-xs font-semibold text-[var(--text2)]">{u.name}</span>
                      </div>
                      <button onClick={() => unblockUser(u.id)} className="text-xs px-2 py-1 rounded-lg font-semibold bg-[#10b98120] text-[#10b981]">
                        {t('connections.unblock')}
                      </button>
                    </div>
                  ))}
                </div>
              </FieldCard>
            )}

            {/* Profile Views */}
            {profileViews.length > 0 && (
              <FieldCard icon={<EyeIcon size={15} />} label={t('connections.profileViews', { count: profileViews.length })}>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {profileViews.map(view => (
                    <div key={view.id} className="flex items-center justify-between p-2 rounded-lg text-xs bg-[var(--surface2)]">
                      <span className="text-[var(--text2)]">{view.name}</span>
                      <span className="text-[var(--text3)]">
                        {new Date(view.viewed_at).toLocaleDateString(locale)}
                      </span>
                    </div>
                  ))}
                </div>
              </FieldCard>
            )}
          </div>
        )}

        {/* PRIVACY TAB */}
        {tab === 'privacy' && (
          <div className="space-y-4">
            <FieldCard icon={<LockIcon size={15} />} label={t('privacy.title')}>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface2)]">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{t('privacy.profileStatus', { status: profile.is_public ? t('privacy.publicState') : t('privacy.privateState') })}</p>
                    <p className="text-xs mt-0.5 text-[var(--text3)]">
                      {profile.is_public ? t('privacy.publicDesc') : t('privacy.privateDesc')}
                    </p>
                  </div>
                  <button onClick={togglePrivacy} disabled={saving}
                    className="px-4 py-2 rounded-lg font-semibold text-sm text-white"
                    style={{ background: profile.is_public ? '#ef4444' : '#10b981' }}>
                    {profile.is_public ? t('privacy.makePrivate') : t('privacy.makePublic')}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface2)]">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{t('privacy.hideOldMessagesTitle')}</p>
                    <p className="text-xs mt-0.5 text-[var(--text3)]">
                      {profile.hide_old_messages ? t('privacy.hideOldMessagesOn') : t('privacy.hideOldMessagesOff')}
                    </p>
                  </div>
                  <button onClick={toggleHideOldMessages} disabled={saving}
                    className="px-4 py-2 rounded-lg font-semibold text-sm text-white"
                    style={{ background: profile.hide_old_messages ? '#10b981' : '#3b82f6' }}>
                    {profile.hide_old_messages ? t('privacy.showAll') : t('privacy.hide')}
                  </button>
                </div>
              </div>
            </FieldCard>

            <FieldCard icon={<BellIcon size={15} />} label={t('privacy.notificationsTitle')}>
              <p className="text-sm text-[var(--text3)]">{t('privacy.notificationsDesc')}</p>
            </FieldCard>

            <FieldCard icon={<KeyIcon size={15} />} label={t('privacy.changePasswordTitle')}>
              <form onSubmit={handleChangePassword} className="space-y-2">
                <div className="relative">
                  <LockIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                  <input
                    type="password"
                    name="current"
                    autoComplete="current-password"
                    maxLength={128}
                    aria-label={t('privacy.currentPasswordPlaceholder')}
                    required
                    placeholder={t('privacy.currentPasswordPlaceholder')}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                </div>
                <div className="relative">
                  <LockIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                  <input
                    type="password"
                    name="next"
                    autoComplete="new-password"
                    maxLength={128}
                    aria-label={t('privacy.newPasswordPlaceholder')}
                    required
                    minLength={8}
                    placeholder={t('privacy.newPasswordPlaceholder')}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                </div>
                <div className="relative">
                  <LockIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
                  <input
                    type="password"
                    name="confirm"
                    autoComplete="new-password"
                    maxLength={128}
                    aria-label={t('privacy.confirmPasswordPlaceholder')}
                    required
                    minLength={8}
                    placeholder={t('privacy.confirmPasswordPlaceholder')}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={cpLoading}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
                  style={{ background: 'var(--primary)' }}>
                  {cpLoading ? <CircleNotchIcon size={14} className="animate-spin" /> : null}
                  {cpLoading ? t('privacy.changePasswordSubmitting') : t('privacy.changePasswordSubmit')}
                </button>
              </form>
            </FieldCard>

            {/* Export Data */}
            <FieldCard icon={<FileTextIcon size={15} />} label={t('privacy.exportDataTitle')}>
              <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface2)]">
                <div>
                  <p className="text-sm font-semibold text-[var(--text)]">{t('privacy.exportDataTitle')}</p>
                  <p className="text-xs mt-0.5 text-[var(--text3)]">{t('privacy.exportDataDesc')}</p>
                </div>
                <button
                  onClick={handleExportData}
                  disabled={exportLoading}
                  className="ml-4 flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-sm text-white"
                  style={{ background: '#3b82f6' }}
                >
                  {exportLoading ? <CircleNotchIcon size={13} className="animate-spin" /> : <FileTextIcon size={13} />}
                  {t('privacy.exportDataButton')}
                </button>
              </div>
            </FieldCard>

            {/* Danger Zone — Delete Account */}
            <FieldCard icon={<WarningIcon size={15} />} label={t('privacy.deleteAccountTitle')}>
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#ef444412] border border-[#ef444430]">
                <div>
                  <p className="text-sm font-semibold text-[#ef4444]">{t('privacy.deleteAccountTitle')}</p>
                  <p className="text-xs mt-0.5 text-[var(--text3)]">{t('privacy.deleteAccountDesc')}</p>
                </div>
                <button
                  onClick={() => { setDeleteEmailInput(''); setShowDeleteModal(true) }}
                  className="ml-4 flex-shrink-0 px-4 py-2 rounded-lg font-semibold text-sm text-white bg-[#ef4444]"
                >
                  {t('privacy.deleteAccountButton')}
                </button>
              </div>
            </FieldCard>
          </div>
        )}

        {/* Delete Account Confirmation Modal */}
        {showDeleteModal && (
          <Modal title={<><WarningIcon size={20} className="text-[#ef4444]" /> {t('privacy.deleteAccountConfirmTitle')}</>} closeLabel={t('privacy.deleteAccountCancelButton')} onClose={() => setShowDeleteModal(false)}>
              <p className="text-sm text-[var(--text3)] mb-4">{t('privacy.deleteAccountConfirmDesc')}</p>
              <input
                type="email"
                value={deleteEmailInput}
                onChange={e => setDeleteEmailInput(e.target.value)}
                placeholder={t('privacy.deleteAccountEmailPlaceholder')}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none mb-4"
                style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleteLoading}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-sm border border-[var(--border)] text-[var(--text2)] bg-[var(--surface2)]"
                >
                  {t('privacy.deleteAccountCancelButton')}
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleteLoading || !deleteEmailInput.trim()}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-1.5 bg-[#ef4444] disabled:opacity-50"
                >
                  {deleteLoading ? <CircleNotchIcon size={13} className="animate-spin" /> : null}
                  {t('privacy.deleteAccountConfirmButton')}
                </button>
              </div>
          </Modal>
        )}

        {/* CUSTOMIZATION TAB */}
        {tab === 'customization' && (
          <div className="space-y-4">
            {/* Bubble Color */}
            <FieldCard icon={<PaletteIcon size={15} />} label={t('customization.bubbleColor')}>
              <div className="grid grid-cols-4 gap-2">
                {BUBBLE_COLORS.map(color => (
                  <button key={color} onClick={() => save({ bubble_color: color }, t('toast.saved'))} disabled={saving} aria-label={color}
                    className={`w-12 h-12 rounded-lg transition-all ${profile.bubble_color === color ? 'scale-110 ring-2' : ''}`}
                    style={{
                      background: color,
                    }} />
                ))}
              </div>
            </FieldCard>

            {/* Languages Settings */}
            <FieldCard icon={<BookOpenIcon size={15} />} label={t('sections.languages')}>
              <div className="space-y-3">
                {([
                  { labelKey: 'langs.native', key: 'nativelang' },
                  { labelKey: 'langs.target', key: 'targetLang' },
                ] as const).map(f => (
                  <div key={f.key} className="flex items-center gap-3">
                    <span className="text-xs font-semibold w-32 flex-shrink-0 text-[var(--text3)]">{t(f.labelKey as any)}</span>
                    {isEditing
                      ? <select value={(profile as any)[f.key] || ''} onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                        className="flex-1 px-2 py-1.5 rounded-lg text-sm outline-none bg-[var(--surface2)] border border-[var(--border)] text-[var(--text)]">
                        <option value="">{t('langs.selectLang')}</option>
                        {LANG_OPTS.map(l => <option key={l} value={l}>{t(`langs.${l}` as any)}</option>)}
                      </select>
                      : <span className="text-sm text-[var(--text2)]">{(profile as any)[f.key] ? t(`langs.${(profile as any)[f.key]}` as any) : t('country.empty')}</span>}
                  </div>
                ))}
                {/* Level CEFR */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold w-32 flex-shrink-0 text-[var(--text3)]">{t('langs.level')}</span>
                  {isEditing
                    ? <div className="flex gap-1.5 flex-wrap">
                      {LEVEL_OPTIONS.map(l => (
                        <button key={l} onClick={() => setProfile(p => ({ ...p, level: l }))}
                          className="text-xs px-2.5 py-1 rounded-full font-bold transition-all"
                          style={{ background: profile.level === l ? (LEVEL_COLORS[l]?.text || 'var(--primary)') : LEVEL_COLORS[l]?.bg || 'var(--surface2)', color: profile.level === l ? '#fff' : LEVEL_COLORS[l]?.text || 'var(--text2)' }}>
                          {l}
                        </button>
                      ))}
                    </div>
                    : <span className="text-sm font-bold px-2.5 py-0.5 rounded-full" style={{ background: levelColor.bg, color: levelColor.text }}>{profile.level || t('country.empty')}</span>}
                </div>
              </div>
            </FieldCard>

            {/* Location */}
            <FieldCard icon={<GlobeIcon size={15} />} label={t('sections.location')}>
              {isEditing
                ? <input value={profile.country} onChange={e => setProfile(p => ({ ...p, country: e.target.value }))} placeholder={t('country.placeholder')} className="w-full outline-none text-sm px-2 py-1.5 rounded-lg bg-[var(--surface2)] border border-[var(--border)] text-[var(--text)]" />
                : <p className="text-sm text-[var(--text2)]">{profile.country || t('country.empty')}</p>}
            </FieldCard>
          </div>
        )}

        {/* ACHIEVEMENTS TAB */}
        {tab === 'achievements' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {/* XP & Level card */}
            <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
              <div className="flex items-center gap-2 mb-3">
                <StarIcon size={15} className="text-[var(--primary-text)]" />
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text3)]">{t('achievements.xpTitle')}</p>
              </div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm text-white bg-[var(--primary)]">
                    {xpLevel}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--text)]">{t('achievements.level', { level: xpLevel })}</p>
                    <p className="text-xs text-[var(--text3)]">{t('achievements.xpProgress', { xp: xpTotal })}</p>
                  </div>
                </div>
                <p className="text-xs text-[var(--text3)]">{t('achievements.xpToNext', { remaining: Math.max(0, 100 - (xpTotal - (xpLevel - 1) * 100)) })}</p>
              </div>
              <div className="h-2 rounded-full overflow-hidden bg-[var(--surface2)]">
                <div
                  className="h-full rounded-full transition-all duration-500 bg-[var(--primary)]"
                  style={{ width: `${Math.min(100, Math.max(0, xpTotal - (xpLevel - 1) * 100))}%` }}
                />
              </div>
            </div>

            {/* Category filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['all', 'chat', 'streak', 'vocabulary', 'social', 'special'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setAchievementCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all border ${
                    achievementCategory === cat
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                      : 'bg-[var(--surface)] text-[var(--text2)] border-[var(--border)]'
                  }`}
                >
                  {t(`achievements.categories.${cat}` as any)}
                </button>
              ))}
            </div>

            {/* Achievement count */}
            <p className="text-xs px-1 text-[var(--text3)]">
              {earnedCount} / {achievements.length} {t('achievements.earned')}
            </p>

            {/* Achievements grid */}
            {filteredAchievements.length === 0 ? (
              <div className="text-center py-12 text-[var(--text3)]">
                <TrophyIcon size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">{t('achievements.noAchievements')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredAchievements.map(achievement => (
                  <div
                    key={achievement.id}
                    className="p-4 rounded-xl bg-[var(--surface)] transition-all"
                    style={{
                      border: achievement.earned ? '1px solid var(--primary)' : '1px solid var(--border)',
                      opacity: achievement.earned ? 1 : 0.6,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ background: achievement.earned ? 'color-mix(in srgb, var(--primary) 15%, transparent)' : 'var(--surface2)' }}
                      >
                        {achievement.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-semibold truncate text-[var(--text)]">{tAchievements(`${achievement.id}.name` as 'first_message.name')}</p>
                          {achievement.earned && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold flex-shrink-0 bg-[#10b98120] text-[#10b981]">✓</span>
                          )}
                        </div>
                        <p className="text-xs mb-2 leading-relaxed text-[var(--text3)]">{tAchievements(`${achievement.id}.description` as 'first_message.description')}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-[var(--primary-text)]">
                            {t('achievements.xpReward', { xp: achievement.xp_reward })}
                          </span>
                          {achievement.earned && achievement.earned_at ? (
                            <span className="text-[10px] text-[var(--text3)]">
                              {t('achievements.earnedOn', { date: new Date(achievement.earned_at).toLocaleDateString(locale) })}
                            </span>
                          ) : !achievement.earned ? (
                            <span className="text-[10px] text-[var(--text3)]">{t('achievements.locked')}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* STATS TAB */}
        {tab === 'stats' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {!activity && !activityError ? (
              <div className="flex items-center justify-center py-20 text-[var(--text3)]">
                <svg className="animate-spin w-8 h-8 opacity-60" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              </div>
            ) : (
              <>
                {/* General stats cards */}
                {stats && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { icon: '💬', value: stats.messages_sent, label: t('statsTab.messagesSent') },
                      { icon: '📝', value: stats.words_sent, label: t('statsTab.wordsSent') },
                      { icon: '🔥', value: stats.streak, label: t('statsTab.streak') },
                      { icon: '📖', value: stats.unique_words_this_week, label: t('statsTab.uniqueWords') },
                      { icon: '✍️', value: stats.longest_sentence_words, label: t('statsTab.longestSentence') },
                    ].map((s, i) => (
                      <div key={i} className="p-3 rounded-xl text-center bg-[var(--surface)] border border-[var(--border)]">
                        <p className="text-xl mb-0.5">{s.icon}</p>
                        <p className="text-xl font-bold text-[var(--text)]">{s.value ?? '—'}</p>
                        <p className="text-[10px] text-[var(--text3)] leading-tight mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Weekly digest */}
                {digest && (
                  <FieldCard icon={<ChartBarIcon size={15} />} label={t('statsTab.weeklyDigest')}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface2)]">
                        <div>
                          <p className="text-xs text-[var(--text3)] mb-0.5">{t('statsTab.messagesThisWeek')}</p>
                          <p className="text-2xl font-bold text-[var(--text)]">{digest.messages.current}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {(() => {
                            const pct = digest.messages.change_pct
                            const up = pct >= 0
                            return (
                              <div className={'flex items-center gap-1 text-sm font-bold ' + (up ? 'text-[#10b981]' : 'text-[#ef4444]')}>
                                {up ? <TrendUpIcon size={16} /> : <TrendDownIcon size={16} />}
                                <span>{up && pct > 0 ? '+' : ''}{pct}%</span>
                              </div>
                            )
                          })()}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-[var(--text2)]">
                          <BookmarkSimpleIcon size={14} className="text-[var(--primary-text)]" />
                          <span>{t('statsTab.vocabThisWeek')}</span>
                        </div>
                        <span className="text-sm font-semibold text-[var(--text)]">{digest.words_added}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-[var(--text2)]">
                          <FlameIcon size={14} className="text-[#f59e0b]" />
                          <span>{t('statsTab.currentStreak')}</span>
                        </div>
                        <span className="text-sm font-semibold text-[var(--text)]">{digest.streak} {t('statsTab.days')}</span>
                      </div>
                      {digest.top_room && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-[var(--text2)]">
                            <HashIcon size={14} className="text-[var(--primary-text)]" />
                            <span>{t('statsTab.mostActiveRoom')}</span>
                          </div>
                          <span className="text-sm font-semibold text-[var(--text)] truncate max-w-[120px]">{digest.top_room.name}</span>
                        </div>
                      )}
                      {digest.languages.length > 0 && (
                        <div>
                          <p className="text-xs text-[var(--text3)] mb-2">{t('statsTab.languageDistribution')}</p>
                          <div className="space-y-1.5">
                            {digest.languages.map((lang, i) => (
                              <div key={i}>
                                <div className="flex justify-between text-xs mb-0.5 text-[var(--text2)]">
                                  <span>{lang.language}</span>
                                  <span>{Math.round(lang.percentage)}%</span>
                                </div>
                                <div className="h-1.5 rounded-full overflow-hidden bg-[var(--surface)]">
                                  <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: lang.percentage + '%' }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </FieldCard>
                )}

                {/* Activity Heatmap */}
                {activity && activity.days.length > 0 && (
                  <FieldCard icon={<TrendUpIcon size={15} />} label={t('statsTab.heatmapTitle')}>
                    <ActivityHeatmap data={activity.days} locale={locale} />
                  </FieldCard>
                )}

                {/* Progress Bar Chart */}
                {activity && activity.weeks.length > 0 && (
                  <FieldCard icon={<ChartBarIcon size={15} />} label={t('statsTab.progressTitle')}>
                    <ProgressChart
                      data={activity.weeks}
                      labelMessages={t('statsTab.messages')}
                      labelVocab={t('statsTab.vocabulary')}
                    />
                  </FieldCard>
                )}

                {/* Empty state */}
                {!activity && (
                  <div className="text-center py-16 text-[var(--text3)]">
                    <ChartBarIcon size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm">{t('statsTab.noData')}</p>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}

function FieldCard({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[var(--primary-text)]">{icon}</span>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--text3)]">{label}</p>
      </div>
      {children}
    </div>
  )
}


// ─── Activity Heatmap (GitHub-style 365-day grid) ───────────────────────────
function ActivityHeatmap({ data, locale }: { data: HeatmapDay[]; locale: string }) {
  const t = useTranslations('ProfilePage.statsTab')
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
  // Build a map of date -> count
  const countMap: Record<string, number> = {}
  data.forEach(d => { countMap[d.date] = d.count })

  // Build 365 days ending today
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0) // the API counts by UTC days
  const days: Date[] = []
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today)
    d.setUTCDate(today.getUTCDate() - i)
    days.push(d)
  }

  // Pad start so week starts on Sunday
  const firstDay = days[0].getUTCDay() // 0=Sun
  const paddedDays: (Date | null)[] = [
    ...Array(firstDay).fill(null),
    ...days,
  ]

  // Chunk into weeks
  const weeks: (Date | null)[][] = []
  for (let i = 0; i < paddedDays.length; i += 7) {
    weeks.push(paddedDays.slice(i, i + 7))
  }

  const maxCount = Math.max(...data.map(d => d.count), 1)

  function getColor(count: number): string {
    if (count === 0) return 'var(--surface2)'
    const intensity = count / maxCount
    if (intensity < 0.25) return 'color-mix(in srgb, var(--primary) 30%, var(--surface2))'
    if (intensity < 0.5) return 'color-mix(in srgb, var(--primary) 55%, var(--surface2))'
    if (intensity < 0.75) return 'color-mix(in srgb, var(--primary) 80%, var(--surface2))'
    return 'var(--primary)'
  }

  const DAYS_LABEL = Array.from({ length: 7 }, (_, i) => format({ weekday: 'narrow' }).format(Date.UTC(2023, 0, 1 + i))) // a Sunday

  // Month labels: find first week each month appears
  const monthLabels: { weekIdx: number; label: string }[] = []
  let lastMonth = -1
  weeks.forEach((week, wi) => {
    const firstReal = week.find(d => d !== null) as Date | undefined
    if (firstReal && firstReal.getUTCMonth() !== lastMonth) {
      lastMonth = firstReal.getUTCMonth()
      monthLabels.push({ weekIdx: wi, label: format({ month: 'short' }).format(firstReal) })
    }
  })

  return (
    <div className="overflow-x-auto">
      <div style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
        {/* Month labels */}
        <div style={{ display: 'flex', gap: 2, paddingLeft: 18 }}>
          {weeks.map((_, wi) => {
            const ml = monthLabels.find(m => m.weekIdx === wi)
            return (
              <div key={wi} style={{ width: 10, fontSize: 8, color: 'var(--text3)', textAlign: 'center', overflow: 'visible', whiteSpace: 'nowrap' }}>
                {ml ? ml.label : ''}
              </div>
            )
          })}
        </div>
        {/* Grid */}
        <div style={{ display: 'flex', gap: 2 }}>
          {/* Day labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginRight: 2 }}>
            {DAYS_LABEL.map((d, i) => (
              <div key={i} style={{ width: 10, height: 10, fontSize: 7, color: 'var(--text3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {i % 2 === 1 ? d : ''}
              </div>
            ))}
          </div>
          {/* Weeks */}
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {week.map((day, di) => {
                if (!day) return <div key={di} style={{ width: 10, height: 10 }} />
                const dateStr = day.toISOString().slice(0, 10)
                const count = countMap[dateStr] || 0
                return (
                  <div
                    key={di}
                    title={`${dateStr}: ${count}`}
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      background: getColor(count),
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>
        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 18, marginTop: 4 }}>
          <span style={{ fontSize: 9, color: 'var(--text3)' }}>{t('less')}</span>
          {[0, 0.1, 0.3, 0.6, 1].map(ratio => getColor(ratio * maxCount)).map((c, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
          ))}
          <span style={{ fontSize: 9, color: 'var(--text3)' }}>{t('more')}</span>
        </div>
      </div>
    </div>
  )
}

// ─── Progress Bar Chart (12-week messages + vocabulary) ─────────────────────
function ProgressChart({ data, labelMessages, labelVocab }: {
  data: ProgressWeek[]
  labelMessages: string
  labelVocab: string
}) {
  const maxVal = Math.max(...data.flatMap(d => [d.messages, d.words_added]), 1)

  return (
    <div>
      {/* Legend */}
      <div className="flex gap-4 mb-4 text-xs text-[var(--text3)]">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--primary)' }} />
          {labelMessages}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm" style={{ background: '#10b981' }} />
          {labelVocab}
        </div>
      </div>
      {/* Chart */}
      <div className="relative" style={{ height: 120 }}>
        <svg width="100%" height="120" viewBox={'0 0 ' + (data.length * 30) + ' 120'} preserveAspectRatio="none">
          {data.map((w, i) => {
            const msgH = Math.round((w.messages / maxVal) * 100)
            const vocH = Math.round((w.words_added / maxVal) * 100)
            const x = i * 30
            return (
              <g key={i}>
                <rect x={x + 2} y={120 - msgH} width={12} height={msgH} rx={2} fill="var(--primary)" opacity={0.8} />
                <rect x={x + 16} y={120 - vocH} width={12} height={vocH} rx={2} fill="#10b981" opacity={0.8} />
              </g>
            )
          })}
        </svg>
      </div>
      {/* X-axis labels */}
      <div className="flex mt-1 overflow-hidden">
        {data.map((w, i) => {
          return (
            <div key={i} style={{ width: (100 / data.length) + '%', textAlign: 'center' }} className="text-[9px] text-[var(--text3)] truncate">
              {w.week.split('-')[1]}
            </div>
          )
        })}
      </div>
    </div>
  )
}
