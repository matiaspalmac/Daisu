export const card = 'panel p-5'

export function Card({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 mb-4 text-lg font-bold"><Icon size={18} className="text-[var(--primary-text)]" />{title}</h2>
      {children}
    </section>
  )
}

export function Bar({ label, value, percentage }: { label: string; value: string; percentage: number }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm mb-1 text-[var(--text2)]"><span>{label}</span><span>{value}</span></div>
      <div aria-hidden="true" className="h-2 rounded-full overflow-hidden bg-[var(--surface3)]">
        <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}

export function Figure({ icon: Icon, tone, value, label }: { icon: React.ElementType; tone: string; value: number; label: string }) {
  return (
    <div className={`panel p-4 flex items-center gap-3 ${tone}`}>
      <Icon size={30} weight="fill" className="flex-shrink-0 text-[var(--tone)]" />
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-tight">{value}</p>
        <p className="text-sm text-[var(--text2)]">{label}</p>
      </div>
    </div>
  )
}

export interface Stats {
  messages_sent: number; words_sent: number; corrections_given: number; streak: number
  unique_words_this_week: number; longest_sentence_words: number
  favorite_rooms: Array<{ name: string; message_count: number }>
  languages_stats: Array<{ language: string; percentage: number }>
}

export interface Achievement {
  id: string
  icon: string
  category: string
  xp_reward: number
  earned: boolean
  earned_at?: string | null
}

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
