import { useTranslations } from 'next-intl'
import Modal from '@/components/ui/modal'
import { CUSTOM_BUBBLE_PRESETS, DEFAULT_CHAT_SETTINGS } from '@/lib/constants/chat'
import { toast } from '@/lib/toast'
import type { ChatSettings } from '@/lib/types/chat'

interface ChatSettingsModalProps {
  roomId: number
  settings: ChatSettings
  change: (change: Partial<ChatSettings> | ((current: ChatSettings) => Partial<ChatSettings>)) => void
  onClose: () => void
}

const CHIP = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--surface2)] text-[var(--text2)] aria-pressed:bg-[var(--primary)] aria-pressed:text-white'
const COLOR = 'w-9 h-9 p-0 border-0 rounded-lg cursor-pointer bg-transparent'

export default function ChatSettingsModal({ roomId, settings, change, onClose }: ChatSettingsModalProps) {
  const t = useTranslations('ChatPage')
  const background = settings.roomBackgrounds[roomId]
  const setBackground = (color?: string) =>
    change(({ roomBackgrounds: { [roomId]: _, ...others } }) => ({ roomBackgrounds: color ? { ...others, [roomId]: color } : others }))

  return (
    <Modal title={t('settings.title')} closeLabel={t('miniProfile.close')} onClose={onClose} className="max-w-lg">
      <div className="space-y-5 text-sm">
        <fieldset>
          <legend className="font-semibold mb-2">{t('settings.bubbleTheme')}</legend>
          <div className="flex flex-wrap gap-2">
            {(['neon', 'pastel', 'minimal', 'custom'] as const).map(theme => (
              <button key={theme} onClick={() => change({ bubbleTheme: theme })} aria-pressed={settings.bubbleTheme === theme} className={CHIP}>{t(`settings.themes.${theme}`)}</button>
            ))}
          </div>
          {settings.bubbleTheme === 'custom' && (
            <div className="mt-3 space-y-3 p-3 rounded-xl bg-[var(--surface2)]">
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-[var(--text2)]">
                <label className="flex items-center gap-2"><input type="color" value={settings.myBubbleColor} onChange={e => change({ myBubbleColor: e.target.value })} className={COLOR} /> {t('settings.myMessages')}</label>
                <label className="flex items-center gap-2"><input type="color" value={settings.otherBubbleColor} onChange={e => change({ otherBubbleColor: e.target.value })} className={COLOR} /> {t('settings.otherMessages')}</label>
              </div>
              <div className="flex flex-wrap gap-2">
                {CUSTOM_BUBBLE_PRESETS.map(({ id, mine, other }) => (
                  <button key={id} onClick={() => change({ myBubbleColor: mine, otherBubbleColor: other })} aria-label={id} title={id} className="flex p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                    <span className="w-5 h-5 rounded-l-md" style={{ background: mine }} /><span className="w-5 h-5 rounded-r-md" style={{ background: other }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </fieldset>
        <fieldset>
          <legend className="font-semibold mb-2">{t('settings.fontSize')}</legend>
          <div className="flex gap-2">
            {(['small', 'medium', 'large'] as const).map(size => (
              <button key={size} onClick={() => change({ fontSize: size })} aria-pressed={settings.fontSize === size} className={CHIP}>{t(`settings.sizes.${size}`)}</button>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="font-semibold mb-2">{t('settings.roomBackground')}</p>
          <div className="flex gap-2 items-center">
            <input type="color" aria-label={t('settings.roomBackground')} value={background ?? '#ffffff'} onChange={e => setBackground(e.target.value)} className={COLOR} />
            {background && <button onClick={() => setBackground()} className={CHIP}>{t('settings.removeBackground')}</button>}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          {(['effectsEnabled', 'textOnlyMode', 'dataSaverMode', 'disableProfileImages'] as const).map(key => (
            <label key={key} className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-[var(--surface2)] text-[var(--text2)]">
              <input type="checkbox" checked={settings[key]} onChange={e => change({ [key]: e.target.checked })} /> {t(`settings.${key}`)}
            </label>
          ))}
        </div>
        <p className="text-xs px-3 py-2 rounded-lg bg-[var(--surface2)] text-[var(--text3)]">{t('settings.shortcutsHint')}</p>
        <button className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[var(--surface2)] text-[var(--text2)] border border-[var(--border)]"
          onClick={() => {
            // What the person wrote (drafts, nicknames) is not a preference: it stays
            change(({ roomDrafts, nicknames, lastRoomId }) => ({ ...DEFAULT_CHAT_SETTINGS, roomDrafts, nicknames, lastRoomId }))
            toast.success(t('toast.settingsReset'))
          }}>
          {t('settings.resetDefaults')}
        </button>
      </div>
    </Modal>
  )
}
