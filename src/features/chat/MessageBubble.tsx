import { useRef, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import {
  ArrowBendUpLeftIcon, BellSlashIcon, CircleNotchIcon, DotsThreeIcon, FlagIcon, PencilSimpleLineIcon, ProhibitIcon,
  SmileyIcon, TranslateIcon, TrashIcon, UserIcon, UserMinusIcon,
} from '@phosphor-icons/react'
import Languages from '@/components/languages'
import { Photo } from '@/components/photo'
import { VoiceNote } from '@/components/voice-note'
import Avatar from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { BUBBLE_THEME_COLORS, EMOJI_REACTIONS, FONT_AVATAR_SIZE, FONT_SIZE_MAP } from '@/lib/constants/chat'
import { useMessageTranslation } from '@/lib/hooks/use-translation'
import type { ChatSettings, Message, Moderation } from '@/lib/types/chat'
import type { SessionUser } from '@/lib/types/user'
import { textOn } from '@/lib/utils/format'

interface MessageBubbleProps {
  message: Message
  /** The first one of a run by the same person shows the picture, the name and the time */
  first: boolean
  me: SessionUser
  name: string
  settings: ChatSettings
  showImages: boolean
  moderation?: Moderation
  canModerate: boolean
  actions: {
    reply: (m: Message) => void
    retry: (m: Message) => void
    react: (m: Message, emoji: string) => void
    profile: (userId: number) => void
    nickname: (m: Message) => void
    moderate: (userId: number, change: Partial<Moderation>) => void
    ban: (m: Message) => void
    remove: (m: Message) => void
    open: (kind: 'correct' | 'corrections' | 'report', m: Message) => void
  }
}

const ACTION = 'w-7 h-7 rounded-full flex items-center justify-center bg-[var(--surface2)] text-[var(--text3)] hover:text-[var(--text)]'
const ITEM = 'gap-2 px-3 py-2 cursor-pointer'

export default function MessageBubble({ message, first, me, name, settings, showImages, moderation, canModerate, actions }: MessageBubbleProps) {
  const t = useTranslations('ChatPage')
  const locale = useLocale()
  const touchX = useRef<number | null>(null)
  const [picking, setPicking] = useState(false)
  const translation = useMessageTranslation(me.nativelang)

  const mine = message.senderId === me.id
  const sent = !message.status
  const isText = !message.voice && !message.photo
  const colors = settings.bubbleTheme === 'custom' ? { mine: settings.myBubbleColor, other: settings.otherBubbleColor } : BUBBLE_THEME_COLORS[settings.bubbleTheme]
  const background = mine ? colors.mine : colors.other

  const reactions = Map.groupBy(message.reactions, r => r.emoji)

  return (
    <div id={`msg-${message.id}`} className={`flex items-end gap-2 group relative ${settings.effectsEnabled ? 'rise' : ''} ${first ? 'pt-2' : ''} ${mine ? 'flex-row-reverse' : ''}`}>
      {!settings.textOnlyMode && (first ? (
        <button onClick={() => actions.profile(message.senderId)} aria-label={name} title={name} className="self-start flex-shrink-0 rounded-full">
          <Avatar id={message.senderId} name={name} image={showImages ? message.userImage : ''} size={FONT_AVATAR_SIZE[settings.fontSize]} />
        </button>
      ) : <span className="flex-shrink-0" style={{ width: FONT_AVATAR_SIZE[settings.fontSize] }} />)}
      <div className={`max-w-[75%] min-w-0 flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
        {first && (
          <p className="flex items-center gap-1.5 max-w-full text-xs mb-0.5 px-1 text-[var(--text3)]">
            {!mine && <><span className="truncate font-semibold text-[var(--text2)]">{name}</span> <Languages speaks={message.speaks} learns={message.learns} size={14} /></>}
            <time dateTime={message.timestamp}>{new Date(message.timestamp).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</time>
          </p>
        )}
        <div
          onDoubleClick={() => sent && actions.reply(message)}
          onTouchStart={e => { touchX.current = e.changedTouches[0].clientX }}
          onTouchEnd={e => { if (sent && touchX.current !== null && Math.abs(e.changedTouches[0].clientX - touchX.current) > 70) actions.reply(message) }}
          className={`max-w-full px-3.5 py-2 break-words whitespace-pre-wrap rounded-[18px] ${mine ? '' : 'border border-[var(--border)]'} ${first ? (mine ? 'rounded-tr-[4px]' : 'rounded-tl-[4px]') : ''} ${message.status === 'sending' ? 'opacity-60' : ''}`}
          style={{ background, color: textOn(background, mine ? '#fff' : 'var(--text)'), fontSize: FONT_SIZE_MAP[settings.fontSize] }}
        >
          {message.replyTo && (
            <button onClick={() => document.getElementById(`msg-${message.replyTo!.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              className="block w-full text-left mb-1 p-2 rounded border-l-4 border-current bg-black/10 text-xs opacity-90">
              <span className="block font-semibold text-xs">{message.replyTo.username}</span>
              <span className="line-clamp-2">{message.replyTo.content}</span>
            </button>
          )}
          {message.voice ? <VoiceNote src={`/api/messages/${message.id}/file`} seconds={message.voice} />
            : message.photo ? <Photo src={`/api/messages/${message.id}/file`} ratio={message.photo} hidden={!showImages || settings.textOnlyMode} /> : message.content}
        </div>

        {message.status === 'error' && (
          <button onClick={() => actions.retry(message)} className="text-xs mt-0.5 px-1 font-semibold text-[var(--danger)]">{t('messages.retry')}</button>
        )}
        {translation.state.status === 'done' && translation.state.visible && (
          <p className="mt-1 px-3 py-1.5 rounded-xl text-sm bg-[var(--primary-light)]">{translation.state.result.translated_text}</p>
        )}
        {(translation.state.status === 'error' || translation.state.status === 'limit_reached') && (
          <p className="text-xs mt-0.5 px-1 text-[var(--text3)]">{t(translation.state.status === 'error' ? 'translation.error' : 'translation.limitReached')}</p>
        )}
        {reactions.size > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {[...reactions].map(([emoji, list]) => (
              <button key={emoji} onClick={() => actions.react(message, emoji)} title={list.map(r => r.userName).join(', ')} aria-pressed={list.some(r => r.userId === me.id)}
                className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full bg-[var(--surface2)] border border-[var(--border)] aria-pressed:border-[var(--primary)]">
                {emoji} <span className="text-[var(--text2)]">{list.length}</span>
              </button>
            ))}
          </div>
        )}
        {!!message.corrections?.length && (
          <button onClick={() => actions.open('corrections', message)} title={t('corrections.badgeTooltip')}
            className="flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary-light)] text-[var(--primary-text)]">
            <PencilSimpleLineIcon size={11} /> {t('corrections.badge', { count: message.corrections.length })}
          </button>
        )}
      </div>

      {sent && (
        <div className={`flex gap-1 flex-shrink-0 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 has-[[data-state=open]]:opacity-100 transition-opacity ${mine ? 'flex-row-reverse' : ''}`}>
          <button onClick={() => actions.reply(message)} className={`${ACTION} max-sm:hidden`} title={t('messages.quickReply')} aria-label={t('messages.quickReply')}><ArrowBendUpLeftIcon size={14} /></button>
          <button onClick={() => setPicking(!picking)} className={ACTION} title={t('actions.react')} aria-label={t('actions.react')} aria-expanded={picking}><SmileyIcon size={14} /></button>
          {!mine && me.nativelang && isText && (
            <button onClick={() => translation.translate(message.content)} disabled={translation.state.status === 'loading'} className={`${ACTION} max-sm:hidden`} title={t('actions.translateTitle')} aria-label={t('actions.translateTitle')}>
              {translation.state.status === 'loading' ? <CircleNotchIcon size={14} className="animate-spin" /> : <TranslateIcon size={14} />}
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger className={ACTION} title={t('actions.more')} aria-label={t('actions.more')}><DotsThreeIcon size={16} weight="bold" /></DropdownMenuTrigger>
            <DropdownMenuContent align={mine ? 'end' : 'start'} className="min-w-52 rounded-xl p-1 shadow-xl bg-[var(--surface)] text-[var(--text)] border border-[var(--border)]">
              {!mine && <>
                {me.nativelang && isText && <DropdownMenuItem className={`${ITEM} sm:hidden`} onSelect={() => translation.translate(message.content)}><TranslateIcon size={15} /> {t('actions.translate')}</DropdownMenuItem>}
                {isText && <DropdownMenuItem className={ITEM} onSelect={() => actions.open('correct', message)}><PencilSimpleLineIcon size={15} /> {t('corrections.buttonTitle')}</DropdownMenuItem>}
                <DropdownMenuItem className={ITEM} onSelect={() => actions.nickname(message)}><UserIcon size={15} /> {t('actions.nickname')}</DropdownMenuItem>
                <DropdownMenuItem className={ITEM} onSelect={() => actions.moderate(message.senderId, { muted: !moderation?.muted })}><BellSlashIcon size={15} /> {t(moderation?.muted ? 'actions.unmute' : 'actions.mute')}</DropdownMenuItem>
                <DropdownMenuItem className={ITEM} onSelect={() => actions.moderate(message.senderId, { blocked: true })}><ProhibitIcon size={15} /> {t('actions.block')}</DropdownMenuItem>
                <DropdownMenuItem className={ITEM} onSelect={() => actions.open('report', message)}><FlagIcon size={15} /> {t('report.title')}</DropdownMenuItem>
                {canModerate && <DropdownMenuItem className={`${ITEM} text-[var(--danger)]`} onSelect={() => actions.ban(message)}><UserMinusIcon size={15} /> {t('actions.banUser')}</DropdownMenuItem>}
              </>}
              {(mine || canModerate) && (
                <DropdownMenuItem className={`${ITEM} text-[var(--danger)]`} onSelect={() => actions.remove(message)}><TrashIcon size={15} /> {t('actions.deleteMessage')}</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {picking && (
        <div className={`absolute z-20 bottom-full flex flex-wrap gap-1 p-2 rounded-xl shadow-xl bg-[var(--surface)] border border-[var(--border)] ${mine ? 'right-10' : 'left-10'}`}>
          {EMOJI_REACTIONS.map(emoji => (
            <button key={emoji} onClick={() => { setPicking(false); actions.react(message, emoji) }} className="w-8 h-8 text-xl hover:scale-125 transition-transform">{emoji}</button>
          ))}
        </div>
      )}
    </div>
  )
}
