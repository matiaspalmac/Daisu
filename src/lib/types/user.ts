export interface PresenceData {
  isOnline: boolean
  lastSeenAt: string | null
  currentRoomId?: number | null
}

/** The signed-in person, as GET /api/session returns it. */
export interface SessionUser {
  id: number
  name: string
  email: string
  image: string
  cover_image: string
  isAdmin: boolean
  bio: string
  nativelang: string
  learninglang: string
  targetLang: string
  level: string
  country: string
  interests: string[]
  tandem_goal: string
  bubble_color: string
  is_public: boolean
  hide_old_messages: boolean
  /** Only people they write to first can write to them. Absent when it is off */
  write_first?: boolean
  membership_tier: string
  /** Whether the date of birth is known and enough. The date itself never leaves the server. */
  age: 'ok' | 'missing' | 'under'
  created_at: string
}

export interface SearchUser {
  id: number
  name: string
  image?: string
  nativelang?: string
  learninglang?: string
  target_lang?: string
  country?: string
  level?: string
}

export interface SearchRoom {
  id: number
  name: string
  language?: string
  members_count?: number
}

export interface SearchMessage {
  id: number
  content: string
  room_id: number
  room_name?: string
  author?: string
}

export interface SearchResults {
  users?: SearchUser[]
  rooms?: SearchRoom[]
  messages?: SearchMessage[]
}
