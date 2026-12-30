import { useEffect, useState } from 'react'
import { CircleNotchIcon, CrownIcon, ShieldIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Languages from '@/components/languages'
import Avatar from '@/components/ui/avatar'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import type { ChatRoom, RoomMember } from '@/lib/types/chat'

export default function RoomMembersPanel({ room, canAppoint, onClose }: { room: ChatRoom; canAppoint: boolean; onClose: () => void }) {
  const t = useTranslations('ChatPage')
  const [members, setMembers] = useState<RoomMember[] | null>(null)

  useEffect(() => {
    apiFetch(`/api/rooms/${room.id}/members`)
      .then(res => (res.ok ? res.json() : []))
      .then(setMembers, () => setMembers([]))
  }, [room.id])

  const appoint = async (member: RoomMember) => {
    const role = member.role === 'moderator' ? 'member' : 'moderator'
    const res = await apiFetch(`/api/rooms/${room.id}/members/${member.id}`, { method: 'PUT', body: JSON.stringify({ role }) }).catch(() => null)
    if (!res?.ok) return toast.error(t('toast.actionError'))
    setMembers(prev => prev!.map(m => (m.id === member.id ? { ...m, role } : m)))
  }

  return (
    <Modal title={t('roomMembers.title')} closeLabel={t('miniProfile.close')} onClose={onClose}>
      {!members && <CircleNotchIcon size={20} className="animate-spin mx-auto my-6 text-[var(--primary-text)]" />}
      {members?.length === 0 && <p className="text-sm text-center py-6 text-[var(--text3)]">{t('roomMembers.empty')}</p>}
      <ul className="space-y-1">
        {members?.map(m => (
          <li key={m.id} className="flex items-center gap-3 p-2 rounded-xl">
            <Avatar id={m.id} name={m.name} image={m.image} size={32} />
            <span className="flex-1 min-w-0 flex items-center gap-1.5 text-sm font-semibold"><span className="truncate">{m.name}</span> <Languages speaks={m.nativelang} learns={m.target_lang} /></span>
            <span className="flex items-center gap-1 text-xs text-[var(--text3)]">{m.role === 'owner' && <CrownIcon size={13} className="text-[var(--warning)]" />} {m.role === 'moderator' && <ShieldIcon size={13} className="text-[var(--primary-text)]" />} {t(`roomMembers.${m.role}`)}</span>
            {canAppoint && !room.is_direct && m.role !== 'owner' && (
              <button onClick={() => appoint(m)} className="btn btn-sm btn-quiet">
                {t(m.role === 'moderator' ? 'roomMembers.removeModerator' : 'roomMembers.makeModerator')}
              </button>
            )}
          </li>
        ))}
      </ul>
    </Modal>
  )
}
