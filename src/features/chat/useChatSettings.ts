import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '@/lib/api/client'
import { DEFAULT_CHAT_SETTINGS } from '@/lib/constants/chat'
import type { ChatSettings } from '@/lib/types/chat'

type Change = Partial<ChatSettings> | ((current: ChatSettings) => Partial<ChatSettings>)

/** The chat preferences of a user, saved on the server a moment after each change. Null until they are loaded. */
export function useChatSettings(userId: number | undefined) {
  const [settings, setSettings] = useState<ChatSettings | null>(null)
  const saved = useRef<string | null>(null) // null: could not be read, so nothing may be overwritten

  useEffect(() => {
    if (!userId) return
    let current = true
    apiFetch(`/api/users/${userId}/chat-settings`)
      .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(data => {
        if (!current) return
        const loaded = { ...DEFAULT_CHAT_SETTINGS, ...data }
        saved.current = JSON.stringify(loaded)
        setSettings(loaded)
      })
      .catch(() => { if (current) setSettings(DEFAULT_CHAT_SETTINGS) })
    return () => { current = false }
  }, [userId])

  useEffect(() => {
    if (!settings || saved.current === null) return
    const body = JSON.stringify(settings)
    if (body === saved.current) return
    const timer = setTimeout(() => {
      saved.current = body
      apiFetch(`/api/users/${userId}/chat-settings`, { method: 'PUT', body }).catch(() => { })
    }, 1200)
    return () => clearTimeout(timer)
  }, [settings, userId])

  const change = (next: Change) =>
    setSettings(prev => prev && { ...prev, ...(typeof next === 'function' ? next(prev) : next) })

  return [settings, change] as const
}
