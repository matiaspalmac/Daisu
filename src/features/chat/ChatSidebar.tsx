import { useState } from 'react'
import { BellIcon, LockIcon, MagnifyingGlassIcon, PlusIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Flag, { LANGUAGES } from '@/components/ui/flag'
import type { ChatRoom } from '@/lib/types/chat'

interface ChatSidebarProps {
  /** Only matters on phones, where the list covers the chat */
  open: boolean
  onClose: () => void
  rooms: ChatRoom[]
  selectedId?: number
  onSelect: (id: number) => void
  targetLang: string
  onLanguage: () => void
  invites: number
  onInvites: () => void
  onCreate: () => void
}

export default function ChatSidebar({ open, onClose, rooms, selectedId, onSelect, targetLang, onLanguage, invites, onInvites, onCreate }: ChatSidebarProps) {
  const t = useTranslations('ChatPage')
  const [search, setSearch] = useState('')
  const [language, setLanguage] = useState('')

  const found = rooms.filter(r => r.name.toLowerCase().includes(search.trim().toLowerCase()) && (!language || r.language === language))
  const sections = [
    { title: t('sidebar.sections.rooms'), list: found.filter(r => r.is_default) },
    { title: t('sidebar.sections.custom'), list: found.filter(r => !r.is_default) },
  ]

  return (
    <>
      {open && <button aria-label={t('miniProfile.close')} onClick={onClose} className="fixed inset-0 z-30 md:hidden bg-black/50" />}
      <aside className={`fixed md:static inset-y-0 left-0 z-40 md:z-auto w-72 h-full flex flex-col flex-shrink-0 bg-[var(--surface)] border-r border-[var(--border)] transition-[transform,visibility] duration-300 ${open ? '' : 'max-md:-translate-x-full max-md:invisible'}`}>
        <div className="border-b border-[var(--border)]">
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <h2 className="text-xl font-extrabold">{t('sidebar.title')}</h2>
            <div className="flex items-center gap-1.5">
              <button onClick={onInvites} title={t('invitations.title')} aria-label={t('invitations.title')}
                className={`relative p-1.5 rounded-full ${invites ? 'bg-[var(--primary-light)] text-[var(--primary-text)]' : 'text-[var(--text3)]'}`}>
                <BellIcon size={16} />
                {invites > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 flex items-center justify-center rounded-full text-xs font-bold text-white bg-[var(--primary)]">
                    {invites > 9 ? '9+' : invites}
                  </span>
                )}
              </button>
              <button onClick={onLanguage} title={t('sidebar.changeLang')}
                className="btn btn-soft btn-sm">
                {targetLang ? <><Flag code={targetLang} /> <span className="sr-only">{t('sidebar.changeLang')}</span></> : t('sidebar.chooseLang')}
              </button>
            </div>
          </div>
          <div className="px-3 pb-2">
            <label className="relative block">
              <MagnifyingGlassIcon size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t('sidebar.placeholder')} aria-label={t('sidebar.placeholder')}
                className="input min-h-10 py-2 pl-9" />
            </label>
          </div>
          <div className="flex gap-1.5 px-3 pb-3 flex-wrap">
            {(['', ...LANGUAGES] as const).map(code => (
              <button key={code} onClick={() => setLanguage(code)} aria-pressed={language === code}
                title={t(`sidebar.filter.${code || 'all'}`)} className="chip min-h-8 px-2.5 py-1 text-xs">
                {code ? <><Flag code={code} /> <span className="sr-only">{t(`sidebar.filter.${code}`)}</span></> : t('sidebar.filter.all')}
              </button>
            ))}
          </div>
        </div>

        <nav aria-label={t('sidebar.sections.rooms')} className="flex-1 overflow-y-auto overscroll-contain p-2">
          {sections.map(({ title, list }) => list.length > 0 && (
            <div key={title} className="mb-2">
              <h3 className="text-sm font-bold px-2 mb-1.5 text-[var(--text2)]">{title}</h3>
              {list.map(room => (
                <button key={room.id} onClick={() => onSelect(room.id)} aria-current={room.id === selectedId || undefined}
                  className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left mb-1 hover:bg-[var(--surface2)] aria-[current]:bg-[var(--primary-light)]">
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm bg-[var(--surface3)] group-aria-[current]:bg-[var(--primary)] group-aria-[current]:text-white">
                    {room.type === 'private' ? <LockIcon size={16} /> : room.language ? <Flag code={room.language} size={20} /> : '#'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold truncate">{room.name}</span>
                    {room.level && <span className="block text-xs font-semibold text-[var(--text2)]">{room.level}</span>}
                  </span>
                </button>
              ))}
            </div>
          ))}
          <button onClick={onCreate} className="btn btn-soft w-full mt-2">
            <PlusIcon size={16} /> {t('sidebar.newRoom')}
          </button>
        </nav>
      </aside>
    </>
  )
}
