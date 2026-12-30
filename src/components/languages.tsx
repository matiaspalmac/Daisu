import { CaretRightIcon } from '@phosphor-icons/react'
import { useLocale, useTranslations } from 'next-intl'
import Flag, { LANGUAGES, type Language } from '@/components/ui/flag'
import { languageInSentence } from '@/lib/utils/language-name'

const known = (code?: string) => LANGUAGES.includes(code as Language) ? code as Language : undefined

/** What somebody speaks and learns. The API sends nothing for private profiles, and then nothing is shown. */
export default function Languages({ speaks, learns, size = 15 }: { speaks?: string; learns?: string; size?: number }) {
  const t = useTranslations('Languages')
  const locale = useLocale()
  const name = (code: Language) => languageInSentence(t(code), locale)
  const from = known(speaks)
  const to = known(learns)
  if (!from && !to) return null
  const label = [from && t('speaks', { language: name(from) }), to && t('learns', { language: name(to) })].filter(Boolean).join(', ')
  return (
    <span role="img" aria-label={label} title={label} className="inline-flex items-center gap-0.5 flex-shrink-0 align-middle">
      <Flag code={from} size={size} />
      {to && <><CaretRightIcon size={9} weight="bold" className="text-[var(--text3)]" /><Flag code={to} size={size} /></>}
    </span>
  )
}
