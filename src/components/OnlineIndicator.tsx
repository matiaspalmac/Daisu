'use client'

import { useEffect, useState } from 'react'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import { apiFetch } from '@/lib/api/client'
import type { PresenceData } from '@/lib/types/user'

/** Green or grey dot, to place over an avatar. */
export function OnlineIndicator({ size = 10, isOnline, className = '' }: { size?: number; isOnline: boolean; className?: string }) {
  const t = useTranslations('OnlineIndicator')
  return (
    <span role="img" aria-label={t(isOnline ? 'online' : 'offline')}
      className={`block rounded-full border-2 border-[var(--surface)] flex-shrink-0 ${isOnline ? 'bg-[#22c55e]' : 'bg-[#6b7280]'} ${className}`}
      style={{ width: size, height: size }} />
  )
}

/** Whether somebody is connected, asked again every half minute. Null until it is known. */
export function usePresence(userId: number | null | undefined): PresenceData | null {
  const [presence, setPresence] = useState<{ userId: number; data: PresenceData } | null>(null)

  useEffect(() => {
    if (!userId) return
    let current = true
    const read = async () => {
      const res = await apiFetch(`/api/users/${userId}/presence`).catch(() => null)
      if (res?.ok) {
        const data = await res.json()
        if (current) setPresence({ userId, data })
      }
    }
    read()
    const timer = setInterval(read, 30_000)
    return () => { current = false; clearInterval(timer) }
  }, [userId])

  return presence?.userId === userId ? presence!.data : null
}

/** "Online", or when the person was last here. */
export function PresenceBadge({ presence, className = '' }: { presence: PresenceData | null; className?: string }) {
  const t = useTranslations('OnlineIndicator')
  const format = useFormatter()
  const now = useNow({ updateInterval: 60_000 })

  if (presence?.isOnline) {
    return <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-[#22c55e]/15 text-[#15803d] dark:text-[#4ade80] ${className}`}>{t('online')}</span>
  }
  if (!presence?.lastSeenAt) return null
  return <span className={`text-xs text-[var(--text3)] ${className}`}>{t('lastSeen', { time: format.relativeTime(new Date(presence.lastSeenAt), now) })}</span>
}
