export const LANGUAGES = ['es', 'en', 'pt'] as const
export type Language = (typeof LANGUAGES)[number]

const DRAWINGS: Record<string, React.ReactNode> = {
  es: <><path fill="#c60b1e" d="M0 0h24v16H0z" /><path fill="#ffc400" d="M0 4h24v8H0z" /></>,
  en: <>
    <path fill="#012169" d="M0 0h24v16H0z" />
    <path stroke="#fff" strokeWidth="3.2" d="m0 0 24 16m0-16L0 16" />
    <path stroke="#c8102e" strokeWidth="1.4" d="m0 0 24 16m0-16L0 16" />
    <path stroke="#fff" strokeWidth="5.2" d="M12 0v16M0 8h24" />
    <path stroke="#c8102e" strokeWidth="3" d="M12 0v16M0 8h24" />
  </>,
  pt: <><path fill="#009739" d="M0 0h24v16H0z" /><path fill="#fedd00" d="m12 1.8 9.6 6.2-9.6 6.2L2.4 8z" /><circle cx="12" cy="8" r="3.5" fill="#012169" /></>,
}

/** Drawn, because Windows shows the flag emojis as two letters. It is decoration: say the language next to it. */
export default function Flag({ code, size = 18, className = '' }: { code?: string; size?: number; className?: string }) {
  const drawing = DRAWINGS[code ?? '']
  if (!drawing) return null
  return (
    <svg viewBox="0 0 24 16" width={size} height={size * 2 / 3} aria-hidden="true"
      className={`inline-block flex-shrink-0 rounded-[3px] ring-1 ring-black/15 overflow-hidden ${className}`}>{drawing}</svg>
  )
}
