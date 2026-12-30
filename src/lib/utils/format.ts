/** Readable text colour for a user-picked #rrggbb background; `fallback` for anything else (CSS variables) */
export function textOn(background: string, fallback: string): string {
  const rgb = /^#[0-9a-f]{6}$/i.test(background) ? parseInt(background.slice(1), 16) : null
  if (rgb === null) return fallback
  const luma = 0.299 * (rgb >> 16) + 0.587 * ((rgb >> 8) & 255) + 0.114 * (rgb & 255)
  return luma > 150 ? '#130f54' : '#ffffff'
}

interface Sent { senderId: number; timestamp: string }

/** Whether a message opens a new group: somebody else wrote before, or five minutes have passed */
export function startsRun(previous: Sent | undefined, message: Sent): boolean {
  return previous?.senderId !== message.senderId || Date.parse(message.timestamp) - Date.parse(previous.timestamp) > 5 * 60_000
}
