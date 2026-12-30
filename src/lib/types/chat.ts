export interface ChatRoom {
  id: number
  name: string
  description: string
  language: string
  level: string
  is_default: boolean
  is_direct: boolean
  type: 'public' | 'private' | 'daily'
  /** Empty when the viewer is not a member. */
  role: 'owner' | 'moderator' | 'member' | ''
}

export interface RoomMember {
  id: number
  name: string
  image: string
  role: 'owner' | 'moderator' | 'member'
}

export interface RoomInvite {
  id: number
  room_id: number
  room_name: string
  inviter_id: number
  inviter_name: string
  inviter_image: string
}

export interface OnlineUser {
  userId: number
  name: string
  image: string
}

export interface CallMember extends OnlineUser {
  muted: boolean
  /** By a moderator */
  silenced: boolean
}

export interface RoomReport {
  id: number
  reason: string
  status: 'pending' | 'resolved' | 'dismissed'
  message_id: number
  message_content: string
  message_deleted: boolean
  voice: number
  author_id: number
  author_name: string
}

export interface RoomBan {
  id: number
  name: string
  image: string
  expires_at: string | null
}

export interface Reaction {
  emoji: string
  userId: number
  userName: string
  userImage: string
}

export interface PeerCorrection {
  id: number
  message_id: number
  corrector_id: number
  corrector_name: string
  corrected_text: string
  explanation: string
  is_helpful: boolean
}

export interface Message {
  id: number
  roomId: number
  senderId: number
  username: string
  userImage: string
  content: string
  timestamp: string
  /** Seconds, when it is a voice note */
  voice?: number
  replyTo?: { id: number; username: string; content: string }
  reactions: Reaction[]
  clientTempId?: string
  // Only in the browser
  status?: 'sending' | 'error'
  corrections?: PeerCorrection[]
}

export interface Moderation { muted: boolean; blocked: boolean }

export interface MiniProfile {
  id: number
  name: string
  image: string
  bio?: string
  nativelang?: string
  targetLang?: string
  level?: string
  country?: string
  interests?: string[]
}

export type FontSize = 'small' | 'medium' | 'large'
export type BubbleTheme = 'neon' | 'pastel' | 'minimal' | 'custom'

export interface ChatSettings {
  bubbleTheme: BubbleTheme
  myBubbleColor: string
  otherBubbleColor: string
  fontSize: FontSize
  effectsEnabled: boolean
  textOnlyMode: boolean
  dataSaverMode: boolean
  disableProfileImages: boolean
  /** By room id */
  roomBackgrounds: Record<string, string>
  /** By user id */
  nicknames: Record<string, string>
  roomDrafts: Record<string, string>
  lastRoomId: string
}

export interface Conversation {
  id: number
  otherUser: { id: number; name: string; image: string }
  lastMessageAt: string | null
  lastMessagePreview: string
  unreadCount: number
}

export interface DirectMessage {
  id: number
  conversation_id: number
  sender_id: number
  content: string
  sent_at: string
  edited_at: string | null
  /** Seconds when it is a voice note, or 0 */
  voice: number
}
