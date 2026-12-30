import {
  CircleNotchIcon, HeadphonesIcon, MicrophoneIcon, MicrophoneSlashIcon, PhoneDisconnectIcon, ProhibitIcon, SpeakerHighIcon, UserIcon, UserMinusIcon,
} from '@phosphor-icons/react'
import { useTranslations } from 'next-intl'
import Languages from '@/components/languages'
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

const BUTTON = 'btn btn-sm rounded-full flex-shrink-0'
const ITEM = 'gap-2 px-3 py-2 cursor-pointer'

/** Who is talking and who is listening in the room, and the controls of the own microphone. */
export default function CallBar({ call, people, myId, showImages, canModerate, nameOf, onProfile, onBlock, onSilence, onBan }: CallBarProps) {
  const t = useTranslations('Voice')
  const tc = useTranslations('ChatPage')
  const inside = call.state === 'in'
  const silenced = people.some(p => p.userId === myId && p.silenced)
  const speakers = people.filter(p => !p.listening)
  const listeners = people.filter(p => p.listening)

  const person = (p: CallMember) => {
    const off = p.muted || p.silenced
    return (
      <li key={p.userId} className="min-w-0">
        <DropdownMenu>
          <DropdownMenuTrigger disabled={p.userId === myId} className="flex items-center gap-1.5 max-w-full pl-1 pr-2 h-8 rounded-full text-xs font-semibold bg-[var(--surface)] border border-[var(--border)]">
            <Avatar name={p.name} image={showImages ? p.image : ''} size={22} />
            <span className="max-w-24 truncate">{nameOf(p.userId, p.name)}</span>
            <Languages speaks={p.speaks} learns={p.learns} size={13} />
            {!p.listening && off && <MicrophoneSlashIcon size={13} className="flex-shrink-0 text-[var(--danger)]" aria-label={t(p.silenced ? 'silencedByMod' : 'muted')} />}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-48 rounded-xl p-1 shadow-xl bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]">
            <DropdownMenuItem className={ITEM} onSelect={() => onProfile(p.userId)}><UserIcon size={15} /> {t('profile')}</DropdownMenuItem>
            <DropdownMenuItem className={ITEM} onSelect={() => onBlock(p.userId)}><ProhibitIcon size={15} /> {tc('actions.block')}</DropdownMenuItem>
            {canModerate && !p.listening && (
              <DropdownMenuItem className={ITEM} onSelect={() => onSilence(p.userId, !p.silenced)}>
                {p.silenced ? <MicrophoneIcon size={15} /> : <MicrophoneSlashIcon size={15} />} {t(p.silenced ? 'allow' : 'silence')}
              </DropdownMenuItem>
            )}
            {canModerate && <DropdownMenuItem className={`${ITEM} text-[var(--danger)]`} onSelect={() => onBan(p.userId)}><UserMinusIcon size={15} /> {tc('actions.banUser')}</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    )
  }

  return (
    <section aria-label={t('title')} className="px-4 py-2 flex items-center gap-2 flex-wrap bg-[var(--surface2)] border-b border-[var(--border)]">
      <div className="flex-1 min-w-40 max-h-24 overflow-y-auto space-y-1.5">
        {people.length === 0 && <p className="text-xs text-[var(--text2)]">{t('empty')}</p>}
        {speakers.length > 0 && <ul aria-label={t('speakers')} className="flex items-center gap-1.5 flex-wrap">{speakers.map(person)}</ul>}
        {listeners.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="flex items-center gap-1 text-xs font-semibold text-[var(--text2)]"><HeadphonesIcon size={14} /> {t('listeners', { count: listeners.length })}</span>
            <ul aria-label={t('listeners', { count: listeners.length })} className="flex items-center gap-1.5 flex-wrap min-w-0">{listeners.map(person)}</ul>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {call.state === 'joining' && <span role="status" className="flex items-center gap-1.5 text-xs text-[var(--text2)]"><CircleNotchIcon size={14} className="animate-spin" /> {t('connecting')}</span>}
        {inside && call.blocked && <button onClick={call.unblock} className={`${BUTTON} btn-primary`}><SpeakerHighIcon size={14} weight="fill" /> {t('unblock')}</button>}
        {call.state === 'out' && <button onClick={call.listen} className={`${BUTTON} btn-secondary`}><HeadphonesIcon size={15} /> {t('listen')}</button>}
        {(call.state === 'out' || (inside && call.listening)) && (
          <button onClick={call.talk} className={`${BUTTON} btn-primary`}><MicrophoneIcon size={14} weight="fill" /> {t(call.listening ? 'talk' : 'join')}</button>
        )}
        {inside && !call.listening && (
          <button onClick={call.toggleMic} aria-pressed={!call.micOn} disabled={silenced} className={`${BUTTON} btn-quiet`}>
            {call.micOn && !silenced ? <MicrophoneIcon size={14} /> : <MicrophoneSlashIcon size={14} />} {t(silenced ? 'silencedByMod' : call.micOn ? 'mute' : 'unmute')}
          </button>
        )}
        {call.state !== 'out' && <button onClick={call.leave} className={`${BUTTON} btn-danger`}><PhoneDisconnectIcon size={14} weight="fill" /> {t('leave')}</button>}
      </div>
    </section>
  )
}
