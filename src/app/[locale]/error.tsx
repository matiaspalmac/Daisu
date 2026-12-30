'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { ArrowCounterClockwiseIcon, HouseIcon, WarningIcon } from '@phosphor-icons/react'
import { Link } from '@/i18n/routing'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const t = useTranslations('ErrorPages')

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert" className="min-h-[70vh] flex items-center justify-center px-4 bg-[var(--bg)]">
      <div
        className="rise text-center max-w-md"
      >
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-[color-mix(in_srgb,var(--danger)_12%,transparent)]">
          <WarningIcon size={32} className="text-[var(--danger)]" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-[var(--text)]">{t('error.title')}</h1>
        <p className="text-sm mb-2 text-[var(--text3)]">{t('error.description')}</p>
        {error.digest && (
          <p className="text-xs mb-6 font-mono text-[var(--text3)]">ID: {error.digest}</p>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={reset}
            className="btn btn-primary"
          >
            <ArrowCounterClockwiseIcon size={16} />
            {t('error.retry')}
          </button>
          <Link href="/" className="btn btn-quiet">
              <HouseIcon size={16} />
              {t('error.home')}
            </Link>
        </div>
      </div>
    </div>
  )
}
