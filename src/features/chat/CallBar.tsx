import { CircleNotchIcon, MicrophoneIcon, MicrophoneSlashIcon, PhoneDisconnectIcon, PhoneIcon, ProhibitIcon, UserIcon, UserMinusIcon } from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Avatar from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { CallMember } from '@/lib/types/chat'
import type { useCall } from './useCall'

interface CallBarProps {
  call: ReturnType<typeof useCall>
  people: CallMember[]
  myId: number
  showImages: boolean
  canModerate: boolean
  nameOf: (userId: number, name: string) => string
  onProfile: (userId: number) => void
  onBlock: (userId: number) => void
  onSilence: (userId: number, silenced: boolean) => void
  onBan: (userId: number) => void
}

const BUTTON = 'flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold flex-shrink-0 disabled:opacity-60'
const ITEM = 'gap-2 px-3 py-2 cursor-pointer'

/** Who is talking in the room, and the controls of the own microphone. */
export default function CallBar({ call, people, myId, showImages, canModerate, nameOf, onProfile, onBlock, onSilence, onBan }: CallBarProps) {
  const t = useTranslations('Voice')
  const tc = useTranslations('ChatPage')
  const inside = call.state === 'in'
  const silenced = people.some(p => p.userId === myId && p.silenced)

  return (
    <section aria-label={t('title')} className="px-4 py-2 flex items-center gap-2 flex-wrap bg-[var(--surface2)] border-b border-[var(--border)]">
      <ul className="flex-1 flex items-center gap-1.5 flex-wrap min-w-32">
        {people.length === 0 && <li className="text-xs text-[var(--text3)]">{t('empty')}</li>}
        {people.map(p => {
          const off = p.muted || p.silenced
          const name = nameOf(p.userId, p.name)
          return (
            <li key={p.userId}>
              <DropdownMenu>
                <DropdownMenuTrigger disabled={p.userId === myId} className="flex items-center gap-1.5 pl-1 pr-2 h-8 rounded-full text-xs font-semibold bg-[var(--surface)] border border-[var(--border)]">
                  <Avatar name={p.name} image={showImages ? p.image : ''} size={22} />
                  <span className="max-w-24 truncate">{name}</span>
                  {off && <MicrophoneSlashIcon size={13} className="text-[#dc2626] dark:text-[#f87171]" aria-label={t(p.silenced ? 'silencedByMod' : 'muted')} />}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="min-w-48 rounded-xl p-1 shadow-xl bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]">
                  <DropdownMenuItem className={ITEM} onSelect={() => onProfile(p.userId)}><UserIcon size={15} /> {t('profile')}</DropdownMenuItem>
                  <DropdownMenuItem className={ITEM} onSelect={() => onBlock(p.userId)}><ProhibitIcon size={15} /> {tc('actions.block')}</DropdownMenuItem>
                  {canModerate && <>
                    <DropdownMenuItem className={ITEM} onSelect={() => onSilence(p.userId, !p.silenced)}>
                      {p.silenced ? <MicrophoneIcon size={15} /> : <MicrophoneSlashIcon size={15} />} {t(p.silenced ? 'allow' : 'silence')}
                    </DropdownMenuItem>
                    <DropdownMenuItem className={`${ITEM} text-[#dc2626] dark:text-[#f87171]`} onSelect={() => onBan(p.userId)}><UserMinusIcon size={15} /> {tc('actions.banUser')}</DropdownMenuItem>
                  </>}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          )
        })}
      </ul>
      {call.state === 'out' ? (
        <button onClick={call.join} className={`${BUTTON} text-white bg-[var(--primary)]`}><PhoneIcon size={14} weight="fill" /> {t('join')}</button>
      ) : <>
        {!inside && <span role="status" className="flex items-center gap-1.5 text-xs text-[var(--text2)]"><CircleNotchIcon size={14} className="animate-spin" /> {t('connecting')}</span>}
        {inside && (
          <button onClick={call.toggleMic} aria-pressed={!call.micOn} disabled={silenced} className={`${BUTTON} bg-[var(--surface)] border border-[var(--border)]`}>
            {call.micOn && !silenced ? <MicrophoneIcon size={14} /> : <MicrophoneSlashIcon size={14} />} {t(silenced ? 'silencedByMod' : call.micOn ? 'mute' : 'unmute')}
          </button>
        )}
        <button onClick={call.leave} className={`${BUTTON} text-white bg-[#dc2626]`}><PhoneDisconnectIcon size={14} weight="fill" /> {t('leave')}</button>
      </>}
    </section>
  )
}
