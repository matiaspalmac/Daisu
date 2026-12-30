import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '@/lib/api/client'
import { socket } from '@/lib/socket'
import type { CallMember, Message, OnlineUser, PeerCorrection, Reaction } from '@/lib/types/chat'
import type { SessionUser } from '@/lib/types/user'

const PAGE = 30 // messages in each piece of history

/** What the server sent, plus what the browser knows and the server does not have in that history yet. */
export function mergeHistory(history: Message[], current: Message[]): Message[] {
  const last = history.at(-1)?.id ?? 0
  return [...history, ...current.filter(m => m.status || m.id > last)]
}

/** Adds a message, or puts the confirmed one in the place of the copy shown while it was being sent. */
export function addMessage(list: Message[], message: Message): Message[] {
  if (list.some(m => m.id === message.id)) return list
  const copy = message.clientTempId ? list.findIndex(m => m.status && m.clientTempId === message.clientTempId) : -1
  return copy < 0 ? [...list, message] : list.with(copy, message)
}

/** The live state of one room. Use it in a component with `key={roomId}`, so each room starts clean. */
export function useRoom(roomId: number, me: SessionUser) {
  const [messages, setMessages] = useState<Message[]>([])
  const [online, setOnline] = useState<OnlineUser[]>([])
  const [typing, setTyping] = useState<Record<number, string>>({})
  const [dailyPrompt, setDailyPrompt] = useState('')
  const [inCall, setInCall] = useState<CallMember[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'offline' | 'denied'>('loading')
  const [hasOlder, setHasOlder] = useState(false)
  const lastTempId = useRef(0)

  useEffect(() => {
    const stopTyping = ({ userId }: { userId: number }) => setTyping(({ [userId]: _, ...rest }) => rest)
    const update = (id: number, change: (m: Message) => Message) => setMessages(prev => prev.map(m => (m.id === id ? change(m) : m)))
    const offs = [
      socket.onReady(async () => {
        try {
          const room = await socket.request<{ history: Message[]; onlineUsers: OnlineUser[]; dailyPrompt: string; call: CallMember[] }>('join room', { roomId })
          setMessages(prev => mergeHistory(room.history, prev))
          setHasOlder(room.history.length >= PAGE)
          setOnline(room.onlineUsers)
          setDailyPrompt(room.dailyPrompt)
          setInCall(room.call)
          setState('ready')
        } catch {
          setState(socket.connected ? 'denied' : 'offline')
        }
      }),
      socket.on('close', () => { setState('offline'); setTyping({}) }),
      socket.on('voice-state', (call: { roomId: number; people: CallMember[] }) => { if (call.roomId === roomId) setInCall(call.people) }),
      socket.on('chat message', (m: Message) => {
        if (m.roomId !== roomId) return
        setMessages(prev => addMessage(prev, m))
        stopTyping({ userId: m.senderId })
      }),
      socket.on('message-deleted', ({ messageId }: { messageId: number }) => setMessages(prev => prev.filter(m => m.id !== messageId))),
      socket.on('reaction-update', ({ messageId, reactions }: { messageId: number; reactions: Reaction[] }) => update(messageId, m => ({ ...m, reactions }))),
      socket.on('peer-correction', (c: PeerCorrection) =>
        update(c.message_id, m => ({ ...m, corrections: [...(m.corrections ?? []).filter(x => x.id !== c.id), c] }))),
      socket.on('user-joined', (user: OnlineUser) => setOnline(prev => [...prev.filter(u => u.userId !== user.userId), user])),
      socket.on('user-left', ({ userId }: { userId: number }) => {
        setOnline(prev => prev.filter(u => u.userId !== userId))
        stopTyping({ userId })
      }),
      socket.on('user-typing', ({ userId, name }: { userId: number; name: string }) => setTyping(prev => ({ ...prev, [userId]: name }))),
      socket.on('user-stop-typing', stopTyping),
    ]
    return () => {
      offs.forEach(off => off())
      socket.send('leave room')
    }
  }, [roomId])

  const deliver = async (message: Message) => {
    const { clientTempId, content, replyTo } = message
    try {
      await socket.request('chat message', {
        roomId, content, clientTempId, replyToId: replyTo?.id ?? 0,
        mentions: online.filter(u => u.userId !== me.id && content.includes(`@${u.name}`)).map(u => u.userId),
      })
    } catch {
      setMessages(prev => prev.map(m => (m.status && m.clientTempId === clientTempId ? { ...m, status: 'error' } : m)))
    }
  }

  const send = (content: string, replyTo?: Message['replyTo']) => {
    const id = --lastTempId.current // negative, so it never meets a real one
    const message: Message = {
      id, roomId, content, replyTo, senderId: me.id, username: me.name, userImage: me.image,
      timestamp: new Date().toISOString(), reactions: [], clientTempId: `${Date.now()}${id}`, status: 'sending',
    }
    setMessages(prev => [...prev, message])
    deliver(message)
  }

  const retry = (message: Message) => {
    setMessages(prev => prev.map(m => (m.id === message.id ? { ...m, status: 'sending' } : m)))
    deliver({ ...message, status: 'sending' })
  }

  /** Returns the page before the oldest message; the caller adds it, to keep its scroll position. */
  const fetchOlder = async (): Promise<Message[]> => {
    const oldest = messages.find(m => !m.status)
    if (!oldest) return []
    const res = await apiFetch(`/api/rooms/${roomId}/messages?before=${oldest.id}`)
    if (!res.ok) return []
    const older: Message[] = await res.json()
    setHasOlder(older.length >= PAGE)
    return older
  }

  return { messages, setMessages, online, inCall, typing, dailyPrompt, setDailyPrompt, state, hasOlder, send, retry, fetchOlder }
}
