import { useEffect, useState } from 'react'
import { ChatCircleDotsIcon, CircleNotchIcon, EnvelopeSimpleIcon, FlagIcon, LockIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import { OnlineIndicator, PresenceBadge, usePresence } from '@/components/OnlineIndicator'
import Avatar from '@/components/ui/avatar'
import Modal from '@/components/ui/modal'
import { useRouter } from '@/i18n/routing'
import { apiFetch } from '@/lib/api/client'
import { LEVEL_COLORS } from '@/lib/constants/chat'
import { socket } from '@/lib/socket'
import { toast } from '@/lib/toast'
import type { MiniProfile } from '@/lib/types/chat'
import ReportDialog from './ReportDialog'

interface Follow { isFollowing: boolean; followsYou: boolean; followersCount: number; followingCount: number }

/** Someone's card. Use it with `key={userId}`. */
export default function MiniProfileModal({ userId, myId, onClose }: { userId: number; myId: number; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const [profile, setProfile] = useState<MiniProfile & { is_public?: boolean } | null>(null)
  const [follow, setFollow] = useState<Follow | null>(null)
  const [busy, setBusy] = useState(false)
  const [reporting, setReporting] = useState(false)
  const presence = usePresence(userId)
  const router = useRouter()

  useEffect(() => {
    const read = (path: string) => apiFetch(`/api/users/${userId}${path}`).then(res => (res.ok ? res.json() : Promise.reject(res.status)))
    read('').then(setProfile, onClose)
    read('/follow-status').then(setFollow, () => { })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once per person
  }, [userId])

  const toggleFollow = async () => {
    setBusy(true)
    try {
      const res = await apiFetch(`/api/users/${userId}/${follow?.isFollowing ? 'unfollow' : 'follow'}`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const next: Follow = await res.json()
      setFollow(next)
      toast.success(t(next.isFollowing ? 'toast.following' : 'toast.unfollowed'))
    } catch {
      toast.error(t('toast.followActionError'))
    } finally {
      setBusy(false)
    }
  }

  const invite = async () => {
    setBusy(true)
    try {
      const { status, retryAfterMs = 0 } = await socket.request<{ status: 'sent' | 'offline' | 'blocked' | 'cooldown'; retryAfterMs?: number }>('private-chat-invite', { toUserId: userId })
      if (status === 'sent') { toast.success(t('privateInvite.sent')); onClose() }
      else if (status === 'offline') toast.error(t('privateInvite.userOffline'))
      else if (status === 'blocked') toast.error(t('privateInvite.blocked'))
      else toast.error(t('privateInvite.cooldown', { minutes: Math.ceil(retryAfterMs / 60_000) }))
    } catch {
      toast.error(t('privateInvite.sendError'))
    } finally {
      setBusy(false)
    }
  }

  const write = async () => {
    setBusy(true)
    try {
      const res = await apiFetch('/api/dms', { method: 'POST', body: JSON.stringify({ userId }) })
      if (!res.ok) throw new Error()
      router.push(`/messages?conversation=${(await res.json()).id}`)
    } catch {
      toast.error(t('toast.actionError'))
      setBusy(false)
    }
  }

  if (reporting) return <ReportDialog target={{ user_id: userId }} onClose={onClose} />

  const tag = 'text-[11px] px-2 py-0.5 rounded-full bg-[var(--surface2)] text-[var(--text2)]'

  return (
    <Modal title={profile?.name ?? '…'} closeLabel={t('miniProfile.close')} onClose={onClose} className="max-w-xs">
      {!profile ? <CircleNotchIcon size={20} className="animate-spin mx-auto my-8 text-[var(--primary-text)]" /> : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="relative">
              <Avatar name={profile.name} image={profile.image} size={64} />
              {presence && <OnlineIndicator isOnline={presence.isOnline} size={14} className="absolute bottom-0 right-0" />}
            </span>
            <div className="min-w-0 space-y-1">
              <PresenceBadge presence={presence} />
              {follow && <p className="text-[11px] text-[var(--text3)]">{t('miniProfile.followersCount', { count: follow.followersCount })} · {t('miniProfile.followingCount', { count: follow.followingCount })}</p>}
              {follow?.followsYou && userId !== myId && <span className={tag}>{t('miniProfile.followsYou')}</span>}
            </div>
          </div>
          {profile.is_public === false && <p className="flex items-center gap-1.5 text-xs text-[var(--text3)]"><LockIcon size={13} /> {t('miniProfile.private')}</p>}
          {profile.bio && <p className="text-sm leading-relaxed text-[var(--text2)] break-words">{profile.bio}</p>}
          <div className="flex flex-wrap gap-1">
            {profile.level && <span className={tag} style={{ color: LEVEL_COLORS[profile.level] }}>{t('miniProfile.level', { level: profile.level })}</span>}
            {profile.country && <span className={tag}>{profile.country}</span>}
            {profile.nativelang && <span className={tag}>{t('miniProfile.nativelang', { lang: profile.nativelang })}</span>}
            {profile.targetLang && <span className={tag}>{t('miniProfile.targetLang', { lang: profile.targetLang })}</span>}
            {profile.interests?.map(i => <span key={i} className={tag}>#{i}</span>)}
          </div>
          {userId !== myId && (
            <div className="grid gap-2">
              <button onClick={toggleFollow} disabled={busy || !follow}
                className={`py-2 rounded-xl text-sm font-semibold disabled:opacity-60 border ${follow?.isFollowing ? 'bg-[var(--surface2)] text-[var(--text2)] border-[var(--border)]' : 'bg-[var(--primary)] text-white border-transparent'}`}>
                {t(follow?.isFollowing ? 'miniProfile.unfollow' : 'miniProfile.follow')}
              </button>
              <button onClick={write} disabled={busy} className="flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold bg-[var(--primary-light)] text-[var(--primary-text)] disabled:opacity-60">
                <EnvelopeSimpleIcon size={16} /> {t('miniProfile.message')}
              </button>
              <button onClick={invite} disabled={busy} className="flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold bg-[var(--primary-light)] text-[var(--primary-text)] disabled:opacity-60">
                <ChatCircleDotsIcon size={16} /> {t('privateInvite.privateChatDescription')}
              </button>
              <button onClick={() => setReporting(true)} className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-[var(--text3)] hover:underline">
                <FlagIcon size={14} /> {t('report.titleUser')}
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
