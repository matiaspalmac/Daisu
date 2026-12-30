'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { TrophyIcon } from '@phosphor-icons/react'
import Avatar from '@/components/ui/avatar'
import { apiFetch } from '@/lib/api/client'
import { useSession } from '@/lib/session'
import PageHeader from '@/components/page-header'

interface LeaderboardEntry {
  id: number
  name: string
  image: string
  xp: number
  level: number
}

const PODIUM: Record<number, { background: string; color: string; height: number }> = {
  1: { background: '#6C4DE6', color: '#FFFFFF', height: 112 },
  2: { background: '#FFB170', color: '#130F54', height: 80 },
  3: { background: '#FFC531', color: '#130F54', height: 60 },
}

export default function LeaderboardClient() {
  const t = useTranslations('LeaderboardPage')
  const { data: session } = useSession()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    apiFetch('/api/leaderboard')
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setEntries)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  const currentUserId = session?.user.id

  return (
    <div className="min-h-screen pb-16" style={{ background: 'var(--bg)' }}>
      <div className="max-w-3xl mx-auto px-4 pt-10">
        <PageHeader image="leaderboard" title={t('title')} subtitle={t('subtitle')} />
        {/* Top 3 podium */}
        {!loading && !error && entries.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-3 gap-2 max-w-md mx-auto items-end"
          >
            {[entries[1], entries[0], entries[2]].map((entry, i) => {
              const rank = [2, 1, 3][i]
              return (
                <div key={entry.id} className="text-center min-w-0">
                  <Avatar name={entry.name} image={entry.image} size={rank === 1 ? 96 : 64} className="mx-auto mb-2 ring-4 ring-[var(--surface)]" />
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>
                    {entry.name}{currentUserId === entry.id && ` (${t('you')})`}
                  </p>
                  <p className="text-xs mb-2" style={{ color: 'var(--text2)' }}>{t('xpValue', { xp: entry.xp.toLocaleString() })}</p>
                  <div
                    className="rounded-t-2xl flex items-center justify-center text-4xl font-extrabold"
                    style={{ ...PODIUM[rank], fontFamily: 'var(--font-display)' }}
                  >
                    {rank}
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}

        {/* Full list */}
        {loading ? (
          <div className="text-center py-16" style={{ color: 'var(--text3)' }}>
            <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-3" style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }} />
            <p className="text-sm">{t('loading')}</p>
          </div>
        ) : error ? (
          <div className="text-center py-16" style={{ color: 'var(--text3)' }}>
            <TrophyIcon size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">{t('error')}</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-16" style={{ color: 'var(--text3)' }}>
            <TrophyIcon size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">{t('empty')}</p>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            {/* Table header */}
            <div className="grid grid-cols-[80px_1fr_60px_70px] items-center px-4 py-2 text-xs font-bold uppercase tracking-wider" style={{ background: 'var(--surface2)', color: 'var(--text3)' }}>
              <span>{t('rank')}</span>
              <span>{t('user')}</span>
              <span className="text-right">{t('level')}</span>
              <span className="text-right">{t('xp')}</span>
            </div>

            {entries.map((entry, index) => {
              const rank = index + 1
              const isCurrentUser = currentUserId === entry.id

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="grid grid-cols-[80px_1fr_60px_70px] items-center px-4 py-3"
                  style={{
                    background: isCurrentUser
                      ? 'color-mix(in srgb, var(--primary) 8%, transparent)'
                      : index % 2 === 0 ? 'var(--surface)' : 'var(--surface2)',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  {/* Rank */}
                  <div>
                    <span className="text-sm font-bold" style={{ color: 'var(--text3)' }}>{rank}</span>
                  </div>

                  {/* User */}
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar name={entry.name} image={entry.image} size={32} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{entry.name}</p>
                      {isCurrentUser && (
                        <span className="text-[9px] font-bold" style={{ color: 'var(--primary-text)' }}>{t('you')}</span>
                      )}
                    </div>
                  </div>

                  {/* Level */}
                  <div className="text-right">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)', color: 'var(--primary-text)' }}>
                      {entry.level}
                    </span>
                  </div>

                  {/* XP */}
                  <div className="text-right">
                    <span className="text-sm font-bold" style={{ color: 'var(--text2)' }}>
                      {entry.xp.toLocaleString()}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
