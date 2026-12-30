import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Avatar from '@/components/ui/avatar'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { toast } from '@/lib/toast'
import type { RoomInvite } from '@/lib/types/chat'

interface RoomInvitationsPanelProps {
  invites: RoomInvite[]
  onClose: () => void
  /** `roomId` only when it was accepted */
  onAnswered: (inviteId: number, roomId?: number) => void
}

export default function RoomInvitationsPanel({ invites, onClose, onAnswered }: RoomInvitationsPanelProps) {
  const t = useTranslations('ChatPage')
  const [busy, setBusy] = useState(false)

  const answer = async (invite: RoomInvite, action: 'accept' | 'decline') => {
    setBusy(true)
    try {
      const res = await apiFetch(`/api/invites/${invite.id}/${action}`, { method: 'POST' })
      if (!res.ok) throw new Error()
      onAnswered(invite.id, action === 'accept' ? invite.room_id : undefined)
    } catch {
      toast.error(t('toast.actionError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={t('invitations.title')} closeLabel={t('miniProfile.close')} onClose={onClose}>
      {invites.length === 0 && <p className="text-sm text-center py-6 text-[var(--text2)]">{t('invitations.empty')}</p>}
      <ul className="space-y-2">
        {invites.map(invite => (
          <li key={invite.id} className="p-3 rounded-xl bg-[var(--surface2)]">
            <p className="flex items-center gap-2 text-sm mb-2">
              <Avatar id={invite.inviter_id} name={invite.inviter_name} image={invite.inviter_image} size={28} />
              <span className="min-w-0"><b>{invite.inviter_name}</b> {t('invitations.invitedYouTo')} <b>{invite.room_name}</b></span>
            </p>
            <div className="flex gap-2">
              <button disabled={busy} onClick={() => answer(invite, 'accept')} className="btn btn-primary btn-sm flex-1">{t('invitations.accept')}</button>
              <button disabled={busy} onClick={() => answer(invite, 'decline')} className="btn btn-quiet btn-sm flex-1">{t('invitations.decline')}</button>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
