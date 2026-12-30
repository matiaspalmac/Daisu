'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { CircleNotchIcon } from '@phosphor-icons/react'
import Modal from '@/components/ui/modal'
import { apiFetch } from '@/lib/api/client'
import { TARGET_LANG_CODES, LANG_FLAGS } from '@/lib/constants/chat'
import { useSession } from '@/lib/session'
import { socket } from '@/lib/socket'
import { toast } from '@/lib/toast'
import type { ChatRoom, Moderation, RoomInvite } from '@/lib/types/chat'
import type { Notification } from '@/lib/types/notifications'
import ChatSettingsModal from '../ChatSettingsModal'
import ChatSidebar from '../ChatSidebar'
import MiniProfileModal from '../MiniProfileModal'
import RoomInvitationsPanel from '../RoomInvitationsPanel'
import RoomView from '../RoomView'
import { useChatSettings } from '../useChatSettings'

type Dialog = 'language' | 'create' | 'settings' | 'invitations' | null

export default function ChatClient() {
  const t = useTranslations('ChatPage')
  const { data: session, update } = useSession()
  const me = session?.user
  const params = useSearchParams()

  const [settings, changeSettings] = useChatSettings(me?.id)
  const [rooms, setRooms] = useState<ChatRoom[] | null>(null)
  const [invites, setInvites] = useState<RoomInvite[]>([])
  const [moderation, setModeration] = useState<Record<number, Moderation>>({})
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [profileId, setProfileId] = useState<number | null>(null)
  const [privateInvite, setPrivateInvite] = useState<{ fromUserId: number; fromName: string } | null>(null)

  const loadRooms = async () => {
    const res = await apiFetch('/api/rooms')
    if (res.ok) setRooms(await res.json())
  }
  const loadInvites = async () => {
    const res = await apiFetch('/api/invites')
    if (res.ok) setInvites(await res.json())
  }
  const enter = async (id: number) => {
    await loadRooms()
    setSelectedId(id)
  }

  const openAccepted = useEffectEvent((id: number) => { enter(id).catch(() => { }) })

  const myId = me?.id
  useEffect(() => {
    if (!myId) return
    const failed = () => setRooms(current => current ?? [])
    const offs = [
      // On every connection, so whatever changed meanwhile appears
      socket.onReady(() => { loadRooms().catch(failed); loadInvites().catch(() => { }) }),
      socket.on('notification', (n: Notification) => { if (n.type === 'room_invite') loadInvites().catch(() => { }) }),
      socket.on('private-chat-invite', setPrivateInvite),
      socket.on('private-chat-invite-response', ({ fromName, accepted, roomId }: { fromName: string; accepted: boolean; roomId: number }) => {
        if (!accepted) return toast.error(t('privateInvite.rejected', { name: fromName }))
        toast.success(t('privateInvite.accepted', { name: fromName }))
        openAccepted(roomId)
      }),
      socket.on('role-changed', () => { loadRooms().catch(() => { }) }),
      socket.on('you-were-mentioned', ({ mentionedBy }: { mentionedBy: string }) => toast.success(t('toast.userMentionedYou', { name: mentionedBy }))),
      socket.on('you-were-banned', ({ reason }: { reason: string }) => {
        toast.error(t('toast.youWereBanned', { reason: reason || t('toast.noReason') }))
        setSelectedId(null)
        loadRooms().catch(() => { })
      }),
    ]
    apiFetch(`/api/users/${myId}/moderation`)
      .then(res => (res.ok ? res.json() : { entries: {} }))
      .then(data => setModeration(data.entries))
      .catch(() => { })
    return () => offs.forEach(off => off())
  }, [myId, t])

  // Links from notifications and from the search: /chat?room=1, ?user=1 or ?invites=1
  useEffect(() => {
    if (!params.size) return
    /* eslint-disable react-hooks/set-state-in-effect -- the address is outside React and is cleaned right after */
    if (params.has('room')) setSelectedId(Number(params.get('room')))
    if (params.has('user')) setProfileId(Number(params.get('user')))
    if (params.has('invites')) setDialog('invitations')
    /* eslint-enable react-hooks/set-state-in-effect */
    window.history.replaceState(null, '', window.location.pathname)
  }, [params])

  if (!me || !settings || !rooms) {
    return <div className="h-full flex items-center justify-center"><CircleNotchIcon className="animate-spin text-[var(--primary-text)]" size={28} /></div>
  }

  const room = rooms.find(r => r.id === selectedId) ?? rooms.find(r => String(r.id) === settings.lastRoomId) ?? rooms[0]

  const select = (id: number) => {
    setSelectedId(id)
    setSidebarOpen(false)
    changeSettings({ lastRoomId: String(id) })
  }

  const moderate = async (userId: number, change: Partial<Moderation>) => {
    const next = { ...(moderation[userId] ?? { muted: false, blocked: false }), ...change }
    try {
      const res = await apiFetch(`/api/users/${me.id}/moderation/${userId}`, { method: 'PUT', body: JSON.stringify(next) })
      if (!res.ok) throw new Error()
      setModeration(prev => ({ ...prev, [userId]: next }))
      toast.success(t(change.blocked ? 'toast.userBlocked' : change.muted ? 'toast.userMuted' : 'toast.preferencesUpdated'))
    } catch {
      toast.error(t('toast.moderationUpdateError'))
    }
  }

  const saveLanguage = async (code: (typeof TARGET_LANG_CODES)[number]) => {
    setDialog(null)
    try {
      const res = await apiFetch(`/api/users/${me.id}/targetlang`, { method: 'PATCH', body: JSON.stringify({ targetLang: code }) })
      if (!res.ok) throw new Error()
      await update()
      toast.success(t('toast.langSaved', { lang: t(`sidebar.filter.${code}`) }))
    } catch {
      toast.error(t('toast.langError'))
    }
  }

  const createRoom = async (form: FormData) => {
    try {
      const res = await apiFetch('/api/rooms', { method: 'POST', body: JSON.stringify({ name: form.get('name') }) })
      if (!res.ok) throw new Error()
      await enter((await res.json()).id)
      setDialog(null)
      toast.success(t('toast.roomCreated'))
    } catch {
      toast.error(t('toast.roomError'))
    }
  }

  const answerPrivateInvite = async (accepted: boolean) => {
    const from = privateInvite!.fromUserId
    setPrivateInvite(null)
    try {
      const { roomId } = await socket.request<{ roomId: number }>('private-chat-invite-response', { toUserId: from, accepted })
      if (accepted) await enter(roomId)
    } catch {
      toast.error(t('privateInvite.sendError'))
    }
  }

  const close = () => setDialog(null)

  return (
    <div className="h-full flex overflow-hidden relative bg-[var(--bg)]">
      <ChatSidebar
        open={sidebarOpen} onClose={() => setSidebarOpen(false)}
        rooms={rooms} selectedId={room?.id} onSelect={select}
        targetLang={me.targetLang} onLanguage={() => setDialog('language')}
        invites={invites.length} onInvites={() => setDialog('invitations')} onCreate={() => setDialog('create')}
      />
      {room && (
        <RoomView
          key={room.id} room={room} me={me} settings={settings} changeSettings={changeSettings}
          moderation={moderation} moderate={moderate} onRoomsChanged={loadRooms}
          onProfile={setProfileId} onSidebar={() => setSidebarOpen(true)} onSettings={() => setDialog('settings')}
        />
      )}

      {dialog === 'settings' && room && <ChatSettingsModal roomId={room.id} settings={settings} change={changeSettings} onClose={close} />}
      {dialog === 'invitations' && (
        <RoomInvitationsPanel invites={invites} onClose={close}
          onAnswered={(id, roomId) => {
            setInvites(prev => prev.filter(i => i.id !== id))
            toast.success(t(roomId ? 'toast.inviteAccepted' : 'toast.inviteDeclined'))
            if (roomId) { close(); enter(roomId).catch(() => { }) }
          }} />
      )}
      {dialog === 'create' && (
        <Modal title={t('createRoom.title')} closeLabel={t('miniProfile.close')} onClose={close}>
          <form action={createRoom}>
            <input name="name" required maxLength={60} autoFocus aria-label={t('createRoom.placeholder')} placeholder={t('createRoom.placeholder')}
              className="w-full px-4 py-2.5 rounded-xl text-sm mb-3 outline-none focus:border-[var(--primary)] bg-[var(--surface2)] border border-[var(--border)]" />
            <button className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-[var(--primary)]">{t('createRoom.submit')}</button>
          </form>
        </Modal>
      )}
      {dialog === 'language' && (
        <Modal title={t('langSelector.title')} closeLabel={t('langSelector.skip')} onClose={close}>
          <p className="text-xs mb-5 text-[var(--text2)]">{t('langSelector.subtitle')}</p>
          <div className="grid grid-cols-3 gap-3">
            {TARGET_LANG_CODES.map(code => (
              <button key={code} onClick={() => saveLanguage(code)} aria-pressed={me.targetLang === code}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface2)] hover:border-[var(--primary)] aria-pressed:bg-[var(--primary)] aria-pressed:border-[var(--primary)] aria-pressed:text-white">
                <span className="text-3xl">{LANG_FLAGS[code]}</span>
                <span className="text-xs font-semibold">{t(`sidebar.filter.${code}`)}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {privateInvite && (
        <Modal title={t('privateInvite.modalTitle', { name: privateInvite.fromName })} closeLabel={t('miniProfile.close')} onClose={() => setPrivateInvite(null)}>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => answerPrivateInvite(true)} className="py-2 rounded-xl text-sm font-semibold text-white bg-[var(--primary)] capitalize">{t('privateInvite.accept')}</button>
            <button onClick={() => answerPrivateInvite(false)} className="py-2 rounded-xl text-sm font-semibold bg-[var(--surface2)] text-[var(--text2)] border border-[var(--border)] capitalize">{t('privateInvite.reject')}</button>
          </div>
        </Modal>
      )}
      {profileId && <MiniProfileModal key={profileId} userId={profileId} myId={me.id} onClose={() => setProfileId(null)} />}
    </div>
  )
}
