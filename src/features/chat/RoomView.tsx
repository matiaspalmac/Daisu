import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CaretDownIcon, ChatCircleIcon, CircleNotchIcon, GearSixIcon, HashIcon, ListIcon, LockIcon, PaperPlaneTiltIcon, PlusIcon, ShieldIcon, UserPlusIcon, UsersIcon, XIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Languages from '@/components/languages'
import { PhotoButton } from '@/components/photo'
import { VoiceRecorder } from '@/components/voice-note'
import { ask, askText } from '@/components/ui/ask'
import Avatar from '@/components/ui/avatar'
import Flag from '@/components/ui/flag'
import { apiFetch } from '@/lib/api/client'
import { FONT_AVATAR_SIZE } from '@/lib/constants/chat'
import { socket } from '@/lib/socket'
import { toast } from '@/lib/toast'
import type { ChatRoom, ChatSettings, Message, Moderation, OnlineUser } from '@/lib/types/chat'
import type { SessionUser } from '@/lib/types/user'
import { startsRun } from '@/lib/utils/format'
import CallBar from './CallBar'
import MessageBubble from './MessageBubble'
import ModerationPanel from './ModerationPanel'
import { SubmitCorrectionModal, ViewCorrectionsModal } from './PeerCorrectionModal'
import ReportDialog from './ReportDialog'
import RoomInviteModal from './RoomInviteModal'
import RoomMembersPanel from './RoomMembersPanel'
import TalkPanel from './TalkPanel'
import { useCall } from './useCall'
import { useRoom } from './useRoom'

interface RoomViewProps {
  room: ChatRoom
  me: SessionUser
  settings: ChatSettings
  changeSettings: (change: (current: ChatSettings) => Partial<ChatSettings>) => void
  moderation: Record<number, Moderation>
  moderate: (userId: number, change: Partial<Moderation>) => void
  onRoomsChanged: () => Promise<void>
  onProfile: (userId: number) => void
  onSidebar: () => void
  onSettings: () => void
}

type Dialog = { kind: 'invite' | 'members' | 'moderation' } | { kind: 'correct' | 'corrections' | 'report'; message: Message } | null

const HEADER_BUTTON = 'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg disabled:opacity-60'

/** One open room. The parent gives it `key={room.id}`. */
export default function RoomView({ room, me, settings, changeSettings, moderation, moderate, onRoomsChanged, onProfile, onSidebar, onSettings }: RoomViewProps) {
  const t = useTranslations('ChatPage')
  const { messages, setMessages, online, inCall, typing, dailyPrompt, setDailyPrompt, state, hasOlder, send, retry, fetchOlder } = useRoom(room.id, me)
  const call = useCall(state === 'ready', id => !!moderation[id]?.muted || !!moderation[id]?.blocked)

  const [text, setText] = useState(settings.roomDrafts[room.id] ?? '')
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [busy, setBusy] = useState(false)
  const [seen, setSeen] = useState<number | null>(null) // last message seen before scrolling up; null at the bottom
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const loadingOlder = useRef(false)
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const canModerate = !room.is_direct && (room.role === 'owner' || room.role === 'moderator' || me.isAdmin)
  const visible = messages.filter(m => !moderation[m.senderId]?.blocked)
  const last = visible.at(-1)
  const avatarSize = FONT_AVATAR_SIZE[settings.fontSize]
  const showImages = !settings.dataSaverMode && !settings.disableProfileImages
  const nameOf = (userId: number, name: string) => settings.nicknames[userId] || name
  const typingNames = Object.entries(typing).filter(([id]) => !moderation[+id]?.blocked && !moderation[+id]?.muted).map(([id, name]) => nameOf(+id, name))

  // Follow the conversation while its end is in view, and always after writing
  const follow = seen === null || last?.status === 'sending'
  useLayoutEffect(() => {
    if (follow) listRef.current?.scrollTo(0, listRef.current.scrollHeight)
  }, [last?.id, follow, state, typingNames.length])

  const handleScroll = async () => {
    const list = listRef.current!
    const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80
    setSeen(current => (atBottom ? null : current ?? last?.id ?? 0))
    if (list.scrollTop > 70 || atBottom || !hasOlder || loadingOlder.current) return
    loadingOlder.current = true
    try {
      const older = await fetchOlder()
      const height = list.scrollHeight
      flushSync(() => setMessages(prev => [...older, ...prev]))
      list.scrollTop += list.scrollHeight - height
    } catch {
      // the next scroll tries again
    } finally {
      loadingOlder.current = false
    }
  }

  const stopTyping = () => {
    if (!typingTimer.current) return
    clearTimeout(typingTimer.current)
    typingTimer.current = undefined
    socket.send('typing-stop')
  }

  const write = (value: string) => {
    setText(value)
    changeSettings(({ roomDrafts: { [room.id]: _, ...drafts } }) => ({ roomDrafts: value ? { ...drafts, [room.id]: value } : drafts }))
    if (!value) return stopTyping()
    if (typingTimer.current) clearTimeout(typingTimer.current)
    else socket.send('typing-start')
    typingTimer.current = setTimeout(stopTyping, 2500)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const content = text.trim()
    if (!content) return
    send(content, replyTo ? { id: replyTo.id, username: replyTo.username, content: replyTo.content } : undefined)
    write('')
    setReplyTo(null)
  }

  const reply = (message: Message) => {
    setReplyTo(message)
    inputRef.current?.focus()
  }

  const mention = /@([^\s@]*)$/.exec(text)?.[1].toLowerCase()
  const mentionable = mention === undefined ? [] : online.filter(u => u.userId !== me.id && u.name.toLowerCase().includes(mention)).slice(0, 8)
  const insertMention = (user: OnlineUser) => {
    write(text.replace(/@[^\s@]*$/, `@${user.name} `))
    inputRef.current?.focus()
  }

  const membership = async (action: 'join' | 'leave') => {
    setBusy(true)
    try {
      const res = await apiFetch(`/api/rooms/${room.id}/${action}`, { method: 'POST' })
      if (!res.ok) throw new Error()
      await onRoomsChanged()
      toast.success(t(action === 'join' ? 'toast.roomJoined' : 'toast.roomLeft'))
    } catch {
      toast.error(t('toast.actionError'))
    } finally {
      setBusy(false)
    }
  }

  const ban = async (userId: number) => {
    const minutes = await askText({ title: t('actions.banUser'), text: t('actions.banHelp'), action: t('actions.banUser'), danger: true, input: { label: t('actions.banPrompt'), value: '60', type: 'number', max: 525_600 } })
    if (minutes === null || !/^\d+$/.test(minutes.trim())) return
    try {
      await socket.request('ban-user', { roomId: room.id, targetUserId: userId, reason: t('actions.banDefaultReason'), durationMinutes: Number(minutes) })
      toast.success(+minutes ? t('toast.userBannedForMinutes', { minutes: +minutes }) : t('toast.userBannedPermanent'))
    } catch {
      toast.error(t('toast.banUserError'))
    }
  }

  const actions = {
    reply,
    retry,
    react: (m: Message, emoji: string) => { socket.request('react', { messageId: m.id, emoji }).catch(() => toast.error(t('toast.actionError'))) },
    profile: onProfile,
    nickname: async (m: Message) => {
      const name = await askText({ title: t('actions.nickname'), action: t('settings.saveBackground'), input: { label: t('settings.nicknamePrompt', { name: m.username }), value: settings.nicknames[m.senderId] ?? '', max: 40 } })
      if (name === null) return
      changeSettings(({ nicknames: { [m.senderId]: _, ...others } }) => ({ nicknames: name.trim() ? { ...others, [m.senderId]: name.trim().slice(0, 40) } : others }))
    },
    moderate,
    ban: (m: Message) => ban(m.senderId),
    remove: async (m: Message) => {
      if (!await ask({ title: t('actions.deleteMessage'), text: t('actions.deleteConfirm'), action: t('actions.deleteMessage'), danger: true })) return
      const res = await apiFetch(`/api/messages/${m.id}`, { method: 'DELETE' }).catch(() => null)
      if (!res?.ok) toast.error(t('toast.messageDeleteError'))
    },
    open: (kind: 'correct' | 'corrections' | 'report', message: Message) => setDialog({ kind, message }),
  }

  const close = () => setDialog(null)

  return (
    <section className="flex-1 flex flex-col overflow-hidden min-w-0">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-1.5 flex-shrink-0 bg-[var(--surface)] border-b border-[var(--border)]">
        <div className="flex items-center gap-2 flex-1 min-w-0 basis-full xl:basis-0">
          <button onClick={onSidebar} className="md:hidden h-8 px-2 flex items-center rounded-lg gap-1 bg-[var(--surface2)] text-[var(--text2)]">
            <ListIcon size={16} /> <span className="sr-only">{t('sidebar.sections.rooms')}</span>
          </button>
          <span className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center flex-shrink-0 bg-[var(--primary-light)]">{room.language ? <Flag code={room.language} size={24} /> : <ChatCircleIcon size={20} className="text-[var(--primary-text)]" />}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-extrabold leading-tight truncate">{room.name}</h1>
              {room.level && (
                <span className="tag tone-primary flex-shrink-0">{room.level}</span>
              )}
            </div>
            {room.description && <p className="max-sm:hidden text-xs truncate text-[var(--text3)]">{room.description}</p>}
          </div>
          <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
            <div className="flex gap-1">
              {online.slice(0, 3).map(u => (
                <button key={u.userId} onClick={() => onProfile(u.userId)} title={u.name} aria-label={u.name} className="rounded-full ring-2 ring-[var(--surface)]">
                  <Avatar id={u.userId} name={u.name} image={showImages ? u.image : ''} size={24} />
                </button>
              ))}
            </div>
            {online.length > 0 && (
              <span className="text-xs font-medium text-[var(--text3)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] inline-block mr-1" />{t('header.online', { count: online.length })}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {room.type === 'private' && !room.role && <span className={`${HEADER_BUTTON} bg-[var(--surface3)] text-[var(--text3)]`}><LockIcon size={11} /> {t('header.inviteOnly')}</span>}
            {room.type === 'public' && !room.role && (
              <button onClick={() => membership('join')} disabled={busy} className={`${HEADER_BUTTON} bg-[var(--primary)] text-white`}><PlusIcon size={11} /> {t('header.join')}</button>
            )}
            {(room.role === 'member' || room.role === 'moderator') && (
              <button onClick={() => membership('leave')} disabled={busy} className={`${HEADER_BUTTON} bg-[var(--surface3)] text-[var(--text2)]`}><XIcon size={11} /> {t('header.leave')}</button>
            )}
            {canModerate && (
              <button onClick={() => setDialog({ kind: 'invite' })} className={`${HEADER_BUTTON} bg-[var(--primary-light)] text-[var(--primary-text)]`}><UserPlusIcon size={14} /> <span className="sr-only sm:not-sr-only">{t('header.invite')}</span></button>
            )}
            {canModerate && (
              <button onClick={() => setDialog({ kind: 'moderation' })} title={t('modPanel.title')} aria-label={t('modPanel.title')} className={`${HEADER_BUTTON} bg-[var(--surface3)] text-[var(--text2)]`}><ShieldIcon size={14} /></button>
            )}
            <button onClick={() => setDialog({ kind: 'members' })} className={`${HEADER_BUTTON} bg-[var(--surface3)] text-[var(--text2)]`}>
              <UsersIcon size={14} /> <span className="sr-only sm:not-sr-only">{t('header.members')}</span>
            </button>
          </div>
        </div>
        {state !== 'denied' && (
          <CallBar
            call={call} people={inCall.filter(p => !moderation[p.userId]?.blocked)} myId={me.id} showImages={showImages} canModerate={canModerate}
            nameOf={nameOf} onProfile={onProfile} onBlock={id => moderate(id, { blocked: true })} onBan={ban}
            onSilence={(targetUserId, silenced) => { socket.request('voice-silence', { roomId: room.id, targetUserId, silenced }).catch(() => toast.error(t('toast.actionError'))) }}
          />
        )}
      </header>

      {state === 'offline' && <p role="status" className="px-4 py-1.5 text-sm font-semibold text-center bg-[#FFC531] text-[#130F54]">{t('messages.reconnecting')}</p>}
      {dailyPrompt && (
        <div className="px-4 py-2 text-sm flex items-center gap-2 bg-[var(--primary-light)] text-[var(--primary-text)] border-b border-[var(--border)]">
          <span className="font-bold flex-shrink-0">{t('header.dailyPrompt')}</span>
          <span className="truncate" title={dailyPrompt}>{dailyPrompt}</span>
          <button onClick={() => setDailyPrompt('')} aria-label={t('miniProfile.close')} className="ml-auto p-1 flex-shrink-0 rounded-full hover:bg-[var(--surface3)]"><XIcon size={14} /></button>
        </div>
      )}

      {room.type === 'public' && state !== 'denied' && <TalkPanel roomId={room.id} myId={me.id} canModerate={canModerate} />}

      <div ref={listRef} onScroll={handleScroll} role="log" aria-label={room.name} tabIndex={0}
        className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 relative [overflow-anchor:none]"
        style={settings.textOnlyMode ? undefined : { backgroundColor: settings.roomBackgrounds[room.id] }}>
        {state === 'loading' ? (
          <div className="h-full flex items-center justify-center"><CircleNotchIcon size={20} className="animate-spin text-[var(--primary-text)]" /></div>
        ) : state === 'denied' ? (
          <p className="h-full flex items-center justify-center text-sm text-[var(--text3)]">{t('messages.unavailable')}</p>
        ) : visible.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-[var(--text3)]">
            <HashIcon size={32} /><p className="text-sm">{t('messages.empty', { room: room.name })}</p>
          </div>
        ) : (
          <div className="space-y-1">
            {visible.map((message, i) => (
              <MessageBubble
                key={message.clientTempId ?? message.id} message={message} first={startsRun(visible[i - 1], message)}
                me={me} name={nameOf(message.senderId, message.username)} settings={settings} showImages={showImages}
                moderation={moderation[message.senderId]} canModerate={canModerate} actions={actions}
              />
            ))}
          </div>
        )}
        {seen !== null && last && last.id > seen && !moderation[last.senderId]?.muted && (
          <button onClick={() => setSeen(null)} className="sticky bottom-0 mx-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg bg-[var(--primary)]">
            <CaretDownIcon size={14} /> {t('messages.newMessages')}
          </button>
        )}
      </div>

      {typingNames.length > 0 && (
        <p className="px-5 py-1.5 text-xs flex items-center gap-1.5 text-[var(--text3)]">
          <span className="flex gap-0.5" aria-hidden="true">
            {[0, 1, 2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce bg-current" style={{ animationDelay: `${i * 100}ms` }} />)}
          </span>
          {t('typing.isTyping', { users: typingNames.join(', ') })}
        </p>
      )}

      <div className="px-4 py-3 flex-shrink-0 bg-[var(--surface)] border-t border-[var(--border)]">
        {replyTo && (
          <div className="px-3 py-2 mb-2 rounded-xl flex items-center justify-between bg-[var(--surface2)]">
            <div className="min-w-0 border-l-4 pl-2 border-[var(--primary)]">
              <p className="text-xs font-semibold text-[var(--primary-text)]">{t('messages.quickReply')} · {nameOf(replyTo.senderId, replyTo.username)}</p>
              <p className="text-sm truncate text-[var(--text2)]">{replyTo.content}</p>
            </div>
            <button type="button" onClick={() => setReplyTo(null)} aria-label={t('report.cancel')} className="p-1 rounded-full text-[var(--text2)] hover:bg-[var(--surface3)]"><XIcon size={16} /></button>
          </div>
        )}
        <form onSubmit={submit} className="relative flex items-center gap-2">
          <Avatar id={me.id} name={me.name} image={showImages ? me.image : ''} size={avatarSize} className="max-sm:hidden" />
          <div className="flex-1 relative min-w-0">
            <input ref={inputRef} value={text} onChange={e => write(e.target.value)} maxLength={5000} autoComplete="off" disabled={state === 'denied'}
              placeholder={t('messages.inputPlaceholder', { room: room.name })} aria-label={t('messages.inputPlaceholder', { room: room.name })}
              className="w-full px-4 py-2.5 rounded-full text-base md:text-sm bg-[var(--surface2)] border border-[var(--border)] focus:border-[var(--primary)]" />
            {mentionable.length > 0 && (
              <div className="absolute bottom-full mb-2 inset-x-0 rounded-xl shadow-xl max-h-52 overflow-y-auto z-50 bg-[var(--surface)] border border-[var(--border)]">
                {mentionable.map(user => (
                  <button key={user.userId} type="button" onClick={() => insertMention(user)} className="w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[var(--surface2)]">
                    <Avatar id={user.userId} name={user.name} image={showImages ? user.image : ''} size={20} /> <span className="truncate">{user.name}</span> <Languages speaks={user.speaks} learns={user.learns} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" onClick={onSettings} title={t('settings.title')} aria-label={t('settings.title')}
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-[var(--surface2)] border border-[var(--border)] text-[var(--text2)]"><GearSixIcon size={16} /></button>
          {!text.trim() ? <><PhotoButton path={`/api/rooms/${room.id}/files/photo`} disabled={state !== 'ready'} /><VoiceRecorder path={`/api/rooms/${room.id}/files/voice`} disabled={state !== 'ready'} /></> : <button type="submit" disabled={state === 'denied'} aria-label={t('messages.send')}
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 disabled:opacity-40 text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)]"><PaperPlaneTiltIcon size={16} /></button>}
        </form>
      </div>

      {dialog?.kind === 'invite' && <RoomInviteModal room={room} onClose={close} />}
      {dialog?.kind === 'members' && <RoomMembersPanel room={room} canAppoint={room.role === 'owner' || me.isAdmin} onClose={close} />}
      {dialog?.kind === 'moderation' && <ModerationPanel room={room} onBan={ban} onClose={close} />}
      {dialog?.kind === 'correct' && <SubmitCorrectionModal message={dialog.message} onClose={close} />}
      {dialog?.kind === 'corrections' && <ViewCorrectionsModal message={dialog.message} myId={me.id} onClose={close} />}
      {dialog?.kind === 'report' && <ReportDialog target={{ message_id: dialog.message.id }} isPrivate={room.type === 'private'} onClose={close} />}
    </section>
  )
}
