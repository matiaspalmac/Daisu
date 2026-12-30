import type { BubbleTheme, ChatSettings, FontSize } from '@/lib/types/chat'

export const LANG_FLAGS: Record<string, string> = { es: '🇪🇸', en: '🇬🇧', pt: '🇧🇷', '': '💬' }

export const LEVEL_COLORS: Record<string, string> = {
  'A1-A2': '#10b981', 'A1': '#10b981', 'B1-B2': '#3b82f6', 'B1': '#3b82f6',
  'C1-C2': '#8b5cf6', 'C1': '#8b5cf6', 'B1-C1': '#6366f1',
}

export const EMOJI_REACTIONS = ['👍', '❤️', '😂', '👏', '🔥', '😮', '💯', '✨', '🎉', '😢']

export const TARGET_LANG_CODES = ['es', 'en', 'pt'] as const

export const BUBBLE_THEME_COLORS: Record<Exclude<BubbleTheme, 'custom'>, { mine: string; other: string }> = {
  neon: { mine: 'var(--primary)', other: 'var(--surface2)' },
  pastel: { mine: '#7c3aed', other: '#f5f3ff' },
  minimal: { mine: '#111827', other: '#e5e7eb' },
}

export const FONT_SIZE_MAP: Record<FontSize, string> = { small: '13px', medium: '15px', large: '17px' }
export const FONT_AVATAR_SIZE: Record<FontSize, number> = { small: 28, medium: 34, large: 40 }

export const CUSTOM_BUBBLE_PRESETS = [
  { id: 'ocean', mine: '#2563eb', other: '#0f172a' },
  { id: 'violet', mine: '#7c3aed', other: '#312e81' },
  { id: 'sunset', mine: '#f97316', other: '#7c2d12' },
  { id: 'forest', mine: '#16a34a', other: '#14532d' },
  { id: 'rose', mine: '#e11d48', other: '#4c0519' },
  { id: 'slate', mine: '#334155', other: '#cbd5e1' },
]

export const DEFAULT_CHAT_SETTINGS: ChatSettings = {
  bubbleTheme: 'neon',
  myBubbleColor: '#2d88ff',
  otherBubbleColor: '#1e2430',
  fontSize: 'large',
  effectsEnabled: true,
  textOnlyMode: false,
  dataSaverMode: false,
  disableProfileImages: false,
  roomBackgrounds: {},
  nicknames: {},
  roomDrafts: {},
  lastRoomId: '',
}
