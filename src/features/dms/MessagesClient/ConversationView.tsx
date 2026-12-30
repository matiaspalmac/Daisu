import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useFormatter, useTranslations } from 'next-intl'
import { ArrowLeftIcon, CheckIcon, ChecksIcon, CircleNotchIcon, FlagIcon, PaperPlaneTiltIcon, PencilIcon, TrashIcon, XIcon } from '@phosphor-icons/react'
import { OnlineIndicator, PresenceBadge, usePresence } from '@/components/OnlineIndicator'
import Languages from '@/components/languages'
import { Photo, PhotoButton } from '@/components/photo'
import { VoiceNote, VoiceRecorder } from '@/components/voice-note'
import { ask } from '@/components/ui/ask'
import Avatar from '@/components/ui/avatar'
import { apiFetch } from '@/lib/api/client'
import { socket } from '@/lib/socket'
import { toast } from '@/lib/toast'
import MiniProfileModal from '@/features/chat/MiniProfileModal'
import ReportDialog from '@/features/chat/ReportDialog'
import type { Conversation, DirectMessage } from '@/lib/types/chat'

const PAGE = 30

interface ConversationViewProps {
  conversation: Conversation
  myId: number
  onBack: () => void
  onRead: () => void
}

/** One open conversation. The parent gives it `key={conversation.id}`. */
export default function ConversationView({ conversation, myId, onBack, onRead }: ConversationViewProps) {
  const t = useTranslations('MessagesPage')
  const format = useFormatter()
  const { id, otherUser } = conversation
  const presence = usePresence(otherUser.id)
  const [messages, setMessages] = useState<DirectMessage[] | null>(null)
  const [hasOlder, setHasOlder] = useState(false)
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<DirectMessage | null>(null)
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const [reporting, setReporting] = useState<number | null>(null)
  const [showProfile, setShowProfile] = useState(false)
  const [readAt, setReadAt] = useState('') // when the other person last read this, while it is open
  const listRef = useRef<HTMLDivElement>(null)
  const loadingOlder = useRef(false)
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const markRead = () => { socket.send('dm-read', { conversationId: id }); onRead() }

  useEffect(() => {
    let hideTyping: ReturnType<typeof setTimeout>
    type Event = { conversationId: number }
    const mine = <T extends Event>(handle: (event: T) => void) => (event: T) => { if (event.conversationId === id) handle(event) }
    const offs = [
      // After a reconnection the page is read again, so nothing is missing
      socket.onReady(async () => {
        const res = await apiFetch(`/api/dms/${id}/messages`).catch(() => null)
        if (!res?.ok) { toast.error(t('error')); return setMessages(current => current ?? []) }
        const page: DirectMessage[] = await res.json()
        setMessages(page)
        setHasOlder(page.length >= PAGE)
        markRead()
      }),
      socket.on('dm-message', mine<Event & { message: DirectMessage }>(({ message }) => {
        setMessages(prev => (!prev || prev.some(m => m.id === message.id) ? prev : [...prev, message]))
        if (message.sender_id !== myId) { setTyping(false); markRead() }
      })),
      socket.on('dm-changed', mine<Event & { messageId: number; message: DirectMessage | null }>(({ messageId, message }) =>
        setMessages(prev => prev && (message ? prev.map(m => (m.id === messageId ? { ...m, ...message } : m)) : prev.filter(m => m.id !== messageId))))),
      socket.on('dm-typing', mine(() => {
        setTyping(true)
        clearTimeout(hideTyping)
        hideTyping = setTimeout(() => setTyping(false), 4000)
      })),
      socket.on('dm-stop-typing', mine(() => setTyping(false))),
      socket.on('dm-read-receipt', mine(() => setReadAt(new Date().toISOString()))),
    ]
    return () => { offs.forEach(off => off()); clearTimeout(hideTyping) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one subscription per conversation
  }, [id, myId])

  const canWrite = conversation.canWrite || messages?.some(m => m.sender_id !== myId)
  const lastId = messages?.at(-1)?.id
  useLayoutEffect(() => { listRef.current?.scrollTo(0, listRef.current.scrollHeight) }, [lastId, typing])

  const loadOlder = async () => {
    if (!hasOlder || loadingOlder.current || !messages?.length) return
    loadingOlder.current = true
    try {
      const res = await apiFetch(`/api/dms/${id}/messages?before=${messages[0].id}`)
      if (!res.ok) return
      const older: DirectMessage[] = await res.json()
      const list = listRef.current!
      const height = list.scrollHeight
      flushSync(() => { setMessages(prev => [...older, ...prev!]); setHasOlder(older.length >= PAGE) })
      list.scrollTop += list.scrollHeight - height
    } catch {
      // the button stays there
    } finally {
      loadingOlder.current = false
    }
  }

  const stopTyping = () => {
    if (!typingTimer.current) return
    clearTimeout(typingTimer.current)
    typingTimer.current = undefined
    socket.send('dm-typing-stop', { conversationId: id })
  }

  const write = (value: string) => {
    setText(value)
    if (typingTimer.current) clearTimeout(typingTimer.current)
    else socket.send('dm-typing-start', { conversationId: id })
    typingTimer.current = setTimeout(stopTyping, 2500)
  }

  const edit = (message: DirectMessage | null) => {
    setEditing(message)
    setText(message?.content ?? '')
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const content = text.trim()
    if (!content || sending) return
    stopTyping()
    setSending(true)
    try {
      const res = await apiFetch(`/api/dms/${id}/messages${editing ? `/${editing.id}` : ''}`, { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ content }) })
      if (!res.ok) throw new Error()
      show(await res.json())
      edit(null)
    } catch {
      toast.error(t('error')) // the text stays in the box
    } finally {
      setSending(false)
    }
  }

  const show = (saved: DirectMessage) =>
    setMessages(prev => (prev!.some(m => m.id === saved.id) ? prev!.map(m => (m.id === saved.id ? { ...m, ...saved } : m)) : [...prev!, saved]))

  const remove = async (message: DirectMessage) => {
    if (!await ask({ title: t('delete'), text: t('deleteConfirm'), action: t('delete'), danger: true })) return
    const res = await apiFetch(`/api/dms/${id}/messages/${message.id}`, { method: 'DELETE' }).catch(() => null)
    if (!res?.ok) return toast.error(t('error'))
    setMessages(prev => prev!.filter(m => m.id !== message.id))
    if (editing?.id === message.id) edit(null)
  }

  const round = 'w-7 h-7 rounded-full flex items-center justify-center bg-[var(--surface2)] text-[var(--text2)] hover:bg-[var(--surface3)]'

  return (
    <>
      <header className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
        <button onClick={onBack} aria-label={t('back')} className="md:hidden w-8 h-8 flex items-center justify-center rounded-full hover:bg-[var(--surface2)] text-[var(--text2)]"><ArrowLeftIcon size={18} /></button>
        <span className="relative">
          <Avatar id={otherUser.id} name={otherUser.name} image={otherUser.image} size={36} />
          {presence && <OnlineIndicator isOnline={presence.isOnline} size={11} className="absolute bottom-0 right-0" />}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold flex items-center gap-1.5"><button onClick={() => setShowProfile(true)} title={t('viewProfile')} className="max-w-full truncate hover:underline">{otherUser.name}</button> <Languages speaks={otherUser.speaks} learns={otherUser.learns} /></h2>
          {typing ? <p className="text-xs italic text-[var(--text3)]">{t('typing', { name: otherUser.name })}</p> : <PresenceBadge presence={presence} />}
        </div>
      </header>

      <div ref={listRef} role="log" aria-label={otherUser.name} tabIndex={0} onScroll={() => { if (listRef.current!.scrollTop < 80) loadOlder() }}
        className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-2 [overflow-anchor:none]">
        {!messages && <CircleNotchIcon size={24} className="animate-spin mx-auto mt-10 text-[var(--primary-text)]" />}
        {hasOlder && <button onClick={loadOlder} className="btn btn-soft btn-sm flex mx-auto">{t('loadMore')}</button>}
        {messages?.map(message => {
          const mine = message.sender_id === myId
          const read = readAt > message.sent_at
          return (
            <div key={message.id} className={`flex items-center gap-2 group ${mine ? 'flex-row-reverse' : ''}`}>
              <div className={`max-w-[75%] min-w-0 ${mine ? 'text-right' : ''}`}>
                <p className={`inline-block max-w-full text-left px-3 py-2 rounded-2xl text-sm leading-relaxed break-words whitespace-pre-wrap ${mine ? 'bg-[var(--primary)] text-white rounded-br-sm' : 'bg-[var(--surface2)] rounded-bl-sm'}`}>{message.voice ? <VoiceNote src={`/api/dms/${id}/messages/${message.id}/file`} seconds={message.voice} /> : message.photo ? <Photo src={`/api/dms/${id}/messages/${message.id}/file`} ratio={message.photo} /> : message.content}</p>
                <p className={`text-xs mt-0.5 flex items-center gap-1 text-[var(--text3)] ${mine ? 'justify-end' : ''}`}>
                  <time dateTime={message.sent_at}>{format.dateTime(new Date(message.sent_at), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
                  {message.edited_at && <span>({t('edited')})</span>}
                  {mine && <span role="img" aria-label={t(read ? 'readReceipt' : 'sent')} title={t(read ? 'readReceipt' : 'sent')}>{read ? <ChecksIcon size={13} className="text-[var(--primary-text)]" /> : <CheckIcon size={13} />}</span>}
                </p>
              </div>
              {!mine && <button onClick={() => setReporting(message.id)} title={t('report')} aria-label={t('report')} className={`${round} flex-shrink-0 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100`}><FlagIcon size={12} /></button>}
              {mine && (
                <div className="flex gap-1 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                  {!message.voice && !message.photo && <button onClick={() => edit(message)} title={t('edit')} aria-label={t('edit')} className={round}><PencilIcon size={12} /></button>}
                  <button onClick={() => remove(message)} title={t('delete')} aria-label={t('delete')} className={round}><TrashIcon size={12} /></button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {editing && (
        <div className="px-4 py-2 flex items-center gap-2 text-xs bg-[var(--primary-light)] text-[var(--primary-text)] border-t border-[var(--border)]">
          <PencilIcon size={14} className="flex-shrink-0" />
          <span className="flex-1 truncate">{t('editingMessage')}: {editing.content}</span>
          <button onClick={() => edit(null)} aria-label={t('cancel')} className="p-1 rounded-full"><XIcon size={14} /></button>
        </div>
      )}
      {!canWrite ? <p className="px-4 py-4 text-sm text-center border-t border-[var(--border)] text-[var(--text2)]">{t('cannotWrite')}</p> : <form onSubmit={submit} className="px-4 py-3 border-t border-[var(--border)] relative flex items-center gap-2">
        <input value={text} onChange={e => write(e.target.value)} onKeyDown={e => { if (e.key === 'Escape' && editing) edit(null) }} maxLength={5000} autoComplete="off" autoFocus
          placeholder={t('inputPlaceholder')} aria-label={t('inputPlaceholder')}
          className="flex-1 min-w-0 px-4 py-2 rounded-full text-base md:text-sm bg-[var(--surface2)] border border-[var(--border)] focus:border-[var(--primary)]" />
        {!text.trim() && !editing ? <><PhotoButton path={`/api/dms/${id}/files/photo`} disabled={!messages} onSent={saved => show(saved as DirectMessage)} /><VoiceRecorder path={`/api/dms/${id}/files/voice`} disabled={!messages} onSent={saved => show(saved as DirectMessage)} /></> : <button disabled={!text.trim() || sending || !messages} aria-label={t(editing ? 'edit' : 'send')}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-40">
          {sending ? <CircleNotchIcon size={16} className="animate-spin" /> : editing ? <CheckIcon size={16} /> : <PaperPlaneTiltIcon size={16} />}
        </button>}
      </form>}
      {reporting !== null && <ReportDialog target={{ dm_message_id: reporting }} isPrivate onClose={() => setReporting(null)} />}
      {showProfile && <MiniProfileModal key={otherUser.id} userId={otherUser.id} myId={myId} onClose={() => setShowProfile(false)} />}
    </>
  )
}
