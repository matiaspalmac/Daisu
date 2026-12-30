import { useEffect, useState } from 'react'
import { CircleNotchIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Avatar from '@/components/ui/avatar'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import type { ChatRoom } from '@/lib/types/chat'
import type { SearchUser } from '@/lib/types/user'

export default function RoomInviteModal({ room, onClose }: { room: ChatRoom; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<{ query: string; users: SearchUser[] }>({ query: '', users: [] })
  const [invited, setInvited] = useState<Record<number, 'inviting' | 'invited'>>({})
  const query = search.trim()

  useEffect(() => {
    if (query.length < 2) return
    let current = true
    const timer = setTimeout(() => {
      apiFetch(`/api/search?type=users&per_page=20&q=${encodeURIComponent(query)}`)
        .then(res => (res.ok ? res.json() : { users: [] }))
        .then(data => { if (current) setFound({ query, users: data.users }) }, () => { if (current) setFound({ query, users: [] }) })
    }, 350)
    return () => { current = false; clearTimeout(timer) }
  }, [query])

  const invite = async (id: number) => {
    setInvited(prev => ({ ...prev, [id]: 'inviting' }))
    const res = await apiFetch(`/api/rooms/${room.id}/invite`, { method: 'POST', body: JSON.stringify({ userId: id }) }).catch(() => null)
    if (res?.ok) return setInvited(prev => ({ ...prev, [id]: 'invited' }))
    toast.error(t('roomInvite.errorInviting'))
    setInvited(({ [id]: _, ...rest }) => rest)
  }

  return (
    <Modal title={`${t('roomInvite.title')}: ${room.name}`} closeLabel={t('miniProfile.close')} onClose={onClose}>
      <input type="search" autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder={t('roomInvite.searchPlaceholder')} aria-label={t('roomInvite.searchPlaceholder')}
        className="input mb-3" />
      {query.length < 2 ? <p className="text-sm text-center py-6 text-[var(--text2)]">{t('roomInvite.typeToSearch')}</p>
        : found.query !== query ? <CircleNotchIcon size={20} className="animate-spin mx-auto my-6 text-[var(--primary-text)]" />
          : found.users.length === 0 ? <p className="text-sm text-center py-6 text-[var(--text2)]">{t('roomInvite.noResults')}</p>
            : (
              <ul className="space-y-1">
                {found.users.map(user => (
                  <li key={user.id} className="flex items-center gap-3 p-2">
                    <Avatar id={user.id} name={user.name} image={user.image} size={32} />
                    <span className="flex-1 min-w-0 truncate text-sm font-semibold">{user.name}</span>
                    <button onClick={() => invite(user.id)} disabled={!!invited[user.id]} className="btn btn-primary btn-sm">
                      {t(`roomInvite.${invited[user.id] ?? 'invite'}`)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
    </Modal>
  )
}
