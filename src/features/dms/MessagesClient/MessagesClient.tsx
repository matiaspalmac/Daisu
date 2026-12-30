'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useFormatter, useTranslations } from 'next-intl'
import { CircleNotchIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { OnlineIndicator, usePresence } from '@/components/OnlineIndicator'
import Avatar from '@/components/ui/avatar'
import { apiFetch } from '@/lib/api/client'
import { useSession } from '@/lib/session'
import { socket } from '@/lib/socket'
import type { Conversation, DirectMessage } from '@/lib/types/chat'
import ConversationView from './ConversationView'

export default function MessagesClient() {
  const t = useTranslations('MessagesPage')
  const me = useSession().data?.user
  const params = useSearchParams()
  const [conversations, setConversations] = useState<Conversation[] | null>(null)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [search, setSearch] = useState('')

  const myId = me?.id
  useEffect(() => {
    if (!myId) return
    const load = async () => {
      const res = await apiFetch('/api/dms').catch(() => null)
      if (res?.ok) setConversations(await res.json())
      else setConversations(current => current ?? [])
    }
    const offs = [
      socket.onReady(load),
      socket.on('dm-changed', load), // the preview may be of the changed message
      socket.on('dm-message', ({ conversationId, message }: { conversationId: number; message: DirectMessage }) => {
        setConversations(prev => {
          const found = prev?.find(c => c.id === conversationId)
          if (!prev || !found) { load(); return prev }
          const unread = message.sender_id === myId ? 0 : found.unreadCount + 1
          return [{ ...found, lastMessagePreview: message.content, lastMessageAt: message.sent_at, unreadCount: unread }, ...prev.filter(c => c !== found)]
        })
      }),
    ]
    return () => offs.forEach(off => off())
  }, [myId])

  // From a notification or a profile: /messages?conversation=1
  useEffect(() => {
    if (!params.has('conversation')) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is outside React and is cleaned right after
    setActiveId(Number(params.get('conversation')))
    window.history.replaceState(null, '', window.location.pathname)
  }, [params])

  if (!me || !conversations) {
    return <div className="h-full flex items-center justify-center"><CircleNotchIcon size={32} className="animate-spin text-[var(--primary-text)]" /></div>
  }

  const active = conversations.find(c => c.id === activeId)
  const found = conversations.filter(c => c.otherUser.name.toLowerCase().includes(search.trim().toLowerCase()))
  const panel = 'flex-col md:rounded-3xl md:border border-[var(--border)] overflow-hidden bg-[var(--surface)]'

  return (
    <div className="h-full flex md:gap-4 md:p-4 bg-[var(--bg)]">
      <aside className={`${panel} w-full md:w-80 flex-shrink-0 ${active ? 'hidden md:flex' : 'flex'}`}>
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h1 className="text-2xl font-extrabold">{t('title')}</h1>
          <label className="mt-2 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface2)] text-[var(--text3)]">
            <MagnifyingGlassIcon size={14} />
            <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')}
              className="w-full bg-transparent text-sm text-[var(--text)] outline-none" />
          </label>
        </div>
        <nav className="flex-1 overflow-y-auto">
          {found.length === 0 && (
            <div className="py-8 text-center text-sm text-[var(--text3)]">
              <Image src="/brand/empty-messages.webp" alt="" width={400} height={400} className="w-32 h-auto mx-auto" />
              {t('noConversations')}
            </div>
          )}
          {found.map(c => <ConversationItem key={c.id} conversation={c} active={c.id === activeId} onClick={() => setActiveId(c.id)} />)}
        </nav>
      </aside>

      <section className={`${panel} flex-1 min-w-0 ${active ? 'flex' : 'hidden md:flex'}`}>
        {active ? (
          <ConversationView key={active.id} conversation={active} myId={me.id} onBack={() => setActiveId(null)}
            onRead={() => setConversations(prev => prev!.map(c => (c.id === active.id ? { ...c, unreadCount: 0 } : c)))} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center text-[var(--text3)]">
            <Image src="/brand/empty-messages.webp" alt="" width={400} height={400} className="w-60 h-auto" />
            <p className="font-medium">{t('selectConversation')}</p>
            <p className="text-sm">{t('selectConversationHint')}</p>
          </div>
        )}
      </section>
    </div>
  )
}

function ConversationItem({ conversation: c, active, onClick }: { conversation: Conversation; active: boolean; onClick: () => void }) {
  const format = useFormatter()
  const presence = usePresence(c.otherUser.id)
  const at = c.lastMessageAt && new Date(c.lastMessageAt)
  const today = at && at.toDateString() === new Date().toDateString()

  return (
    <button onClick={onClick} aria-current={active || undefined}
      className="w-full flex items-center gap-3 px-4 py-3 text-left border-l-2 border-transparent hover:bg-[var(--surface2)] aria-[current]:bg-[var(--primary-light)] aria-[current]:border-[var(--primary)]">
      <span className="relative flex-shrink-0">
        <Avatar name={c.otherUser.name} image={c.otherUser.image} size={44} />
        {presence && <OnlineIndicator isOnline={presence.isOnline} size={12} className="absolute bottom-0 right-0" />}
        {c.unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--primary)] text-white text-[10px] font-bold flex items-center justify-center">{c.unreadCount > 99 ? '99+' : c.unreadCount}</span>
        )}
      </span>
      <span className="flex-1 min-w-0">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold truncate">{c.otherUser.name}</span>
          {at && <time dateTime={c.lastMessageAt!} className="text-[11px] flex-shrink-0 text-[var(--text3)]">{format.dateTime(at, today ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' })}</time>}
        </span>
        <span className={`block text-xs truncate mt-0.5 ${c.unreadCount ? 'font-medium' : 'text-[var(--text3)]'}`}>{c.lastMessagePreview}</span>
      </span>
    </button>
  )
}
